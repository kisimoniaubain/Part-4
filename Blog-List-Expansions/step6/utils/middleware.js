const logger = require('./logger')

const errorHandler = (error, request, response, next) => {
  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid or missing' })
  }
  
  logger.error(error.message)
  next(error)
}

module.exports = {
  errorHandler
}
