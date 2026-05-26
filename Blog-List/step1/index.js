const express = require('express')
const mongoose = require('mongoose')
const app = express()

const blogSchema = mongoose.Schema({
  title: String,
  author: String,
  url: String,
  likes: Number,
})

const collectionName = process.env.MONGODB_COLLECTION || 'step1'
const Blog = mongoose.model('Blog', blogSchema, collectionName)

// Set MONGODB_URI for Atlas; falls back to local MongoDB for local development.
const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost/bloglist'
mongoose.connect(mongoUrl, { family: 4 })

app.use(express.json())

app.get('/api/blogs', (request, response) => {
  Blog.find({}).then((blogs) => {
    response.json(blogs)
  })
})

app.post('/api/blogs', (request, response) => {
  const blog = new Blog(request.body)

  blog.save().then((result) => {
    response.status(201).json(result)
  })
})

const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} using collection ${collectionName}`)
})
