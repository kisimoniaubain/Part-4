const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7
  }
]

beforeEach(async () => {
  await Blog.deleteMany({})
  const blogObject = new Blog(initialBlogs[0])
  await blogObject.save()
})

test('blogs are returned as json and correct count is returned', async () => {
  const response = await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(response.body.length, initialBlogs.length)
})

test('unique identifier property of the blog posts is named id', async () => {
  const response = await api.get('/api/blogs')

  const firstBlog = response.body[0]

  assert.notStrictEqual(firstBlog.id, undefined)
  assert.strictEqual(firstBlog._id, undefined)
  assert.strictEqual(firstBlog.__v, undefined)
})

after(async () => {
  await mongoose.connection.close()
})
