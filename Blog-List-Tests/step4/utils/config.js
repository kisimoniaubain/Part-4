const path = require('path')
const dotenv = require('dotenv')

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env'
dotenv.config({ path: path.resolve(process.cwd(), envFile) })

const PORT = process.env.PORT || 3003
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'step4'

const MONGODB_URI = process.env.NODE_ENV === 'test'
  ? (process.env.MONGODB_URI_TEST || 'mongodb://localhost/bloglist_test')
  : (process.env.MONGODB_URI || 'mongodb://localhost/bloglist')

module.exports = {
  MONGODB_URI,
  PORT,
  MONGODB_COLLECTION
}
