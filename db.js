const mongoose = require('mongoose')

// The Jest preset supplies a temporary local MongoDB URI during tests.
if (process.env.NODE_ENV === 'test' && !process.env.MONGODB_URI) {
  throw new Error('Run tests through npm test so Jest provisions its test database')
}
mongoose.connect(
  process.env.MONGODB_URI || 'mongodb://root:example@db:27017/?authSource=admin',
  process.env.NODE_ENV === 'test' ? { dbName: 'lab08-tests' } : {}
)
module.exports = mongoose
