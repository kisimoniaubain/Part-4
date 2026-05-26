const config = require('./utils/config')
const express = require('express')
const app = express()
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const logger = require('./utils/logger')
const middleware = require('./utils/middleware')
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

// Register token extractor globally before mounting routes
app.use(middleware.tokenExtractor)

app.get('/', (request, response) => {
  response.json({ message: 'Blog API is running', version: '4.20' })
})

app.use('/api/login', loginRouter)
// Bind userExtractor strictly to the /api/blogs endpoints
app.use('/api/blogs', middleware.userExtractor, blogsRouter)
app.use('/api/users', usersRouter)

// Error handling middleware goes last
app.use(middleware.errorHandler)

module.exports = app
