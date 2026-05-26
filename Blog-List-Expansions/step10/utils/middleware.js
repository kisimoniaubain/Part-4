const logger = require('./logger')
const jwt = require('jsonwebtoken')
const User = require('../models/user')

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')
  
  if (authorization && authorization.startsWith('Bearer ')) {
    request.token = authorization.replace('Bearer ', '')
  } else {
    request.token = null
  }

  next() // Crucial: Moves execution to the next middleware or router path match
}

const userExtractor = async (request, response, next) => {
  // If tokenExtractor found a token, decode it and find the user
  if (request.token) {
    try {
      const decodedToken = jwt.verify(request.token, process.env.SECRET)
      if (decodedToken.id) {
        request.user = await User.findById(decodedToken.id)
      }
    } catch (error) {
      // Pass token errors to the centralized errorHandler middleware
      return next(error)
    }
  }

  next()
}

const errorHandler = (error, request, response, next) => {
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  } else if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid or missing' })
  }

  logger.error(error.message)
  next(error)
}

module.exports = {
  tokenExtractor,
  userExtractor,
  errorHandler
}
