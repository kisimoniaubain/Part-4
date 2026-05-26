const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost/Helper-Functions'
const PORT = process.env.PORT || 3003
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'step1'

module.exports = {
  MONGODB_URI,
  PORT,
  MONGODB_COLLECTION
}
