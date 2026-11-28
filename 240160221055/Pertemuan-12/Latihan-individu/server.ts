import app from "./app.js";
import { env } from "./src/config/env.js";
import { logger } from "./src/utils/logger.js";
import { setupGracefulShutdown } from "./src/utils/shutdown.js";

const server = app.listen(env.PORT, () => {
  logger.info(`Server Sistem Perpustakaan berjalan di http://localhost:${env.PORT}`, {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    logLevel: env.LOG_LEVEL,
  });
});

setupGracefulShutdown(server);
