import { env } from './src/config/env';
import app from './app';
import prisma from './client';
import { logger } from './src/utils/logger';

const server = app.listen(env.PORT, () => {
  logger.info('Server started', {
    context: 'server',
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
  });
});

let isShuttingDown = false;

const shutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('Shutdown signal received', { context: 'server', signal });

  const forceTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out, forcing exit', {
      context: 'server',
      timeoutMs: env.SHUTDOWN_TIMEOUT_MS,
    });
    process.exit(1);
  }, env.SHUTDOWN_TIMEOUT_MS);
  forceTimer.unref();

  server.close(async (err) => {
    if (err) {
      logger.error('Error closing HTTP server', {
        context: 'server',
        error: err.message,
      });
    } else {
      logger.info('HTTP server closed', { context: 'server' });
    }

    try {
      await prisma.$disconnect();
      logger.info('Prisma disconnected', { context: 'server' });
    } catch (dbErr: any) {
      logger.error('Error disconnecting Prisma', {
        context: 'server',
        error: dbErr?.message,
      });
    } finally {
      clearTimeout(forceTimer);
      logger.info('Shutdown complete', { context: 'server' });
      process.exit(err ? 1 : 0);
    }
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled promise rejection', {
    context: 'process',
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught exception', {
    context: 'process',
    error: err.message,
    stack: err.stack,
  });
  shutdown('uncaughtException');
});