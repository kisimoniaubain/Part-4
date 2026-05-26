const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const bcrypt = require('bcrypt')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
    likes: 5
  }
]

describe('when there are initially some blogs saved', () => {
  let token // Variable to store our valid authentication token string

  beforeEach(async () => {
    // 1. Completely purge databases to avoid data cross-contamination
    await Blog.deleteMany({})
    await User.deleteMany({})

    // 2. Create a clean test user account to act as a creator
    const passwordHash = await bcrypt.hash('supersecret', 10)
    const user = new User({
      username: 'testcreator',
      name: 'Test Creator User',
      passwordHash
    })
    const savedUser = await user.save()

    // 3. Log in with the newly created account to get a valid JWT token
    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'testcreator', password: 'supersecret' })
    
    token = loginResponse.body.token // Capture the token string

    // 4. Map the initial blogs, linking them explicitly to our user ID, and save them
    const blogObjects = initialBlogs.map(blog => new Blog({ ...blog, user: savedUser._id }))
    const promiseArray = blogObjects.map(blog => blog.save())
    await Promise.all(promiseArray)
  })

  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  // --- FIX FOR BROKEN ADDITION TESTS & ADDITION OF THE 401 TEST ---
  describe('addition of a new blog', () => {
    test('succeeds with valid token and data', async () => {
      const newBlog = {
        title: 'Async/await simplifies making async calls',
        author: 'Matti Luukkainen',
        url: 'https://fullstackopen.com/'
      }

      // Fix: We provide the required Authorization header configuration
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const response = await api.get('/api/blogs')
      const titles = response.body.map(r => r.title)

      assert.strictEqual(response.body.length, initialBlogs.length + 1)
      assert.ok(titles.includes('Async/await simplifies making async calls'))
    })

    test('fails with status code 401 Unauthorized if token is not provided', async () => {
      const newBlog = {
        title: 'An Unauthenticated Attack Attempt',
        author: 'Anonymous',
        url: 'https://unsafe-url.com/'
      }

      // Action: Post the blog completely omitting the Authorization header payload
      const result = await api
        .post('/api/blogs')
        .send(newBlog)
        .expect(401)
        .expect('Content-Type', /application\/json/)

      // Verify that the error message is cleanly returned from our exception handler middleware
      assert.ok(result.body.error.includes('token missing or invalid'))

      // Verify the collection length did not expand
      const response = await api.get('/api/blogs')
      assert.strictEqual(response.body.length, initialBlogs.length)
    })

    test('if the likes property is missing from the request, it defaults to 0', async () => {
      const newBlogWithoutLikes = {
        title: 'Blog without likes entry',
        author: 'Tester',
        url: 'https://testurl.org'
      }

      const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlogWithoutLikes)
        .expect(201)

      assert.strictEqual(response.body.likes, 0)
    })
  })
})

after(async () => {
  await mongoose.connection.close()
})
