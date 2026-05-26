const { describe, test, after, beforeEach } = require('node:test')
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
    url: 'http://www.u.arizona.edu/...',
    likes: 5
  }
]

let token = null

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  
  // Create a test user
  const passwordHash = await bcrypt.hash('password', 10)
  const user = new User({
    username: 'testuser',
    name: 'Test User',
    passwordHash
  })
  await user.save()
  
  // Get JWT token by logging in
  const loginResponse = await api
    .post('/api/login')
    .send({
      username: 'testuser',
      password: 'password'
    })
  
  token = loginResponse.body.token
  
  // Insert initial blogs linked to the user
  const blogsWithUser = initialBlogs.map(blog => ({
    ...blog,
    user: user._id
  }))
  await Blog.insertMany(blogsWithUser)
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

test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Async/Await is awesome',
    author: 'Refactor Master',
    url: 'https://example.com/async-await',
    likes: 15
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const response = await api.get('/api/blogs')

  assert.strictEqual(response.body.length, initialBlogs.length + 1)

  const titles = response.body.map(b => b.title)
  assert.ok(titles.includes('Async/Await is awesome'))
})

test('if the likes property is missing from the request, it defaults to 0', async () => {
  const newBlogMissingLikes = {
    title: 'Testing default values',
    author: 'Code Sentinel',
    url: 'https://example.com/defaults'
  }

  const response = await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlogMissingLikes)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(response.body.likes, 0)
})

test('blog without title is not added and returns 400 Bad Request', async () => {
  const newBlogMissingTitle = {
    author: 'Anonymous Writer',
    url: 'https://example.com/no-title',
    likes: 2
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlogMissingTitle)
    .expect(400)
})

test('blog without url is not added and returns 400 Bad Request', async () => {
  const newBlogMissingUrl = {
    title: 'A Blog Without A Link',
    author: 'Ghost Developer',
    likes: 4
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlogMissingUrl)
    .expect(400)
})

describe('deletion of a blog', () => {
  test('succeeds with status code 204 if id is valid', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length - 1)

    const titles = blogsAtEnd.map(b => b.title)
    assert.strictEqual(titles.includes(blogToDelete.title), false)
  })
})

describe('updating a blog', () => {
  test('succeeds with status code 200 and updates the likes count', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToUpdate = blogsAtStart[0]

    const updatedLikesData = {
      title: blogToUpdate.title,
      author: blogToUpdate.author,
      url: blogToUpdate.url,
      likes: blogToUpdate.likes + 10
    }

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedLikesData)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 10)

    const blogsAtEnd = await Blog.find({})
    const updatedBlogInDb = blogsAtEnd.find(b => b.id === blogToUpdate.id)
    assert.strictEqual(updatedBlogInDb.likes, blogToUpdate.likes + 10)
  })
})

describe('when there are initially some users and blogs in the db', () => {
  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    // 1. Seed a test user first so the blog POST/GET has an owner to link to
    const testUser = new User({
      username: 'testuser',
      name: 'Test Admin',
      passwordHash: 'hashedpasswordstring'
    })
    const savedUser = await testUser.save()

    // 2. Seed an initial blog explicitly linked to our new test user's ID
    const initialBlog = new Blog({
      title: 'Things I Don\'t Know as of 2018',
      author: 'Dan Abramov',
      url: 'https://overreacted.io/...',
      likes: 0,
      user: savedUser._id // Manual assignment of the relational link
    })
    const savedBlog = await initialBlog.save()

    // 3. Keep the user document synced by updating its local blogs array reference
    savedUser.blogs = savedUser.blogs.concat(savedBlog._id)
    await savedUser.save()
  })

  // Test Case for Step 4.17
  test('blogs are returned with creator user information populated', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    const firstBlog = response.body[0]

    // Verify that 'user' property is a populated object, not a raw ID string
    assert.strictEqual(typeof firstBlog.user, 'object')
    assert.notStrictEqual(firstBlog.user, null)
    
    // Assert that specified schema projection fields exist inside the child object
    assert.strictEqual(firstBlog.user.username, 'testuser')
    assert.strictEqual(firstBlog.user.name, 'Test Admin')
    assert.notStrictEqual(firstBlog.user.id, undefined)
  })
})

describe('when adding a new blog post', () => {
  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    // Seed a valid user for login simulation
    const passwordHash = await bcrypt.hash('secretpass', 10)
    const user = new User({ username: 'authuser', name: 'Authenticated User', passwordHash })
    await user.save()
  })

  test('fails with status code 401 Unauthorized if token is not provided', async () => {
    const newBlog = {
      title: 'Unsecured Blog Post Attempt',
      author: 'Hacker',
      url: 'https://unsafe.com'
    }

    // Try posting without setting the Authorization header
    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/)

    // Confirm that the database collection size remains exactly 0
    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, 0)
  })

  test('succeeds with status code 201 if a valid token is provided', async () => {
    // 1. Log in programmatically to secure a token payload
    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'authuser', password: 'secretpass' })

    const token = loginResponse.body.token

    const newBlog = {
      title: 'Secured via Token',
      author: 'Verified User',
      url: 'https://safe.com'
    }

    // 2. Perform the request using the Bearer schema authentication header
    const postResponse = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(postResponse.body.title, 'Secured via Token')

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, 1)
  })
})

after(async () => {
  await mongoose.connection.close()
})
