// Windows tidak bisa mengirim SIGTERM antar proses, jadi handler dipicu dari dalam proses server
process.on("message", (sinyal) => process.emit(sinyal, sinyal));
process.channel?.unref();
