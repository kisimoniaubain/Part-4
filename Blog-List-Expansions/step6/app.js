const config = require('./utils/config')
const express = require('express')
const app = express()
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const logger = require('./utils/logger')
const { errorHandler } = require('./utils/middleware')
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
app.use('/api/login', loginRouter)
app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use(errorHandler)

module.exports = app
