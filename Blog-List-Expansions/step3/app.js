const config = require('./utils/config')
const express = require('express')
const app = express()
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const logger = require('./utils/logger')
const mongoose = require('mongoose')

if (process.env.NODE_ENV !== 'test') {
  logger.info('connecting to', config.MONGODB_URI)
}

mongoose.connect(config.MONGODB_URI, { family: 4 })
  .then(() => {
    if (process.env.NODE_ENV !== 'test') {
      logger.info('connected to MongoDB')
    }
  })
  .catch((error) => {
    logger.error('error connecting to MongoDB:', error.message)
  })

app.use(express.json())
app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)

module.exports = app
