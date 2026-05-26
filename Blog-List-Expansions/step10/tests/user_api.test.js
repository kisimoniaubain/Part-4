const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

describe('when there is initially one user in db', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const rootUser = new User({
      username: 'root',
      name: 'Superuser',
      passwordHash: 'notarealhashjustforseeding'
    })
    await rootUser.save()
  })

  test('creation fails with correct status code and message if username is less than 3 chars', async () => {
    const usersAtStart = await User.find({})

    const newUser = {
      username: 'ed',
      name: 'Ed Shortname',
      password: 'validpassword123'
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('must be at least 3 characters long'))

    const usersAtEnd = await User.find({})
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with correct status code and message if password is less than 3 chars', async () => {
    const usersAtStart = await User.find({})

    const newUser = {
      username: 'validusername',
      name: 'Joe Shortpass',
      password: '12'
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('must be at least 3 characters long'))

    const usersAtEnd = await User.find({})
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with status 400 if username is not unique', async () => {
    const usersAtStart = await User.find({})

    const duplicateUser = {
      username: 'root',
      name: 'Another Root User',
      password: 'securepassword999'
    }

    const result = await api
      .post('/api/users')
      .send(duplicateUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('username to be unique'))

    const usersAtEnd = await User.find({})
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
})

after(async () => {
  await mongoose.connection.close()
})
