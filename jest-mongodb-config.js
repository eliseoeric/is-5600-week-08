module.exports = {
  mongodbMemoryServerOptions: {
    binary: { version: '7.0.14' },
    instance: {
      dbName: 'lab08-tests',
      // Avoid platform-specific Unix socket permissions; tests use TCP.
      args: ['--nounixsocket'],
    },
    autoStart: false,
  },
  mongoURLEnvName: 'MONGODB_URI',
};
