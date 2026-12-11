module.exports = {
    mongodbMemoryServerOptions: {
        binary: {
            version: '7.0.24',
        },
        instance: {
            dbName: 'jest',
            storageEngine: 'wiredTiger',
        },
        autoStart: false,
    },
    mongoURLEnvName: 'MONGODB_URI',
};