const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

describe('total likes', () => {
  test('of empty list is zero', () => {
    const blogs = []
    const result = listHelper.totalLikes(blogs)
    assert.strictEqual(result, 0)
  })

  test('when list has only one blog, equals the likes of that', () => {
    const listWithOneBlog = [
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5,
        __v: 0
      }
    ]

    const result = listHelper.totalLikes(listWithOneBlog)
    assert.strictEqual(result, 5)
  })

  test('of a bigger list is calculated right', () => {
    const blogs = [
      {
        _id: '5a422a851b54a676234d17f7',
        title: 'React patterns',
        author: 'Michael Chan',
        url: 'https://reactpatterns.com/',
        likes: 7,
        __v: 0
      },
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
        likes: 5,
        __v: 0
      },
      {
        _id: '5a422b3a1b54a676234d17f9',
        title: 'Canonical string reduction',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
        likes: 12,
        __v: 0
      }
    ]

    const result = listHelper.totalLikes(blogs)
    assert.strictEqual(result, 24)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    const blogs = []
    const result = listHelper.favoriteBlog(blogs)
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, returns that blog properly formatted', () => {
    const listWithOneBlog = [
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5,
        __v: 0
      }
    ]

    const expectedResult = {
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      likes: 5
    }

    const result = listHelper.favoriteBlog(listWithOneBlog)
    assert.deepStrictEqual(result, expectedResult)
  })

  test('finds the blog with the most likes in a larger list', () => {
    const blogs = [
      {
        _id: '5a422a851b54a676234d17f7',
        title: 'React patterns',
        author: 'Michael Chan',
        url: 'https://reactpatterns.com/',
        likes: 7,
        __v: 0
      },
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
        likes: 5,
        __v: 0
      },
      {
        _id: '5a422b3a1b54a676234d17f9',
        title: 'Canonical string reduction',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
        likes: 12,
        __v: 0
      }
    ]

    const expectedResult = {
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      likes: 12
    }

    const result = listHelper.favoriteBlog(blogs)
    assert.deepStrictEqual(result, expectedResult)
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    const blogs = []
    const result = listHelper.mostBlogs(blogs)
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, returns that author with a count of 1', () => {
    const listWithOneBlog = [
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5,
        __v: 0
      }
    ]

    const expectedResult = {
      author: 'Edsger W. Dijkstra',
      blogs: 1
    }

    const result = listHelper.mostBlogs(listWithOneBlog)
    assert.deepStrictEqual(result, expectedResult)
  })

  test('finds the author with the largest amount of blogs in a larger list', () => {
    const blogs = [
      { _id: '1', title: 'React patterns', author: 'Michael Chan', url: 'http://...', likes: 7, __v: 0 },
      { _id: '2', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'http://...', likes: 5, __v: 0 },
      { _id: '3', title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'http://...', likes: 12, __v: 0 },
      { _id: '4', title: 'First Class tests', author: 'Robert C. Martin', url: 'http://...', likes: 10, __v: 0 },
      { _id: '5', title: 'TDD harms architecture', author: 'Robert C. Martin', url: 'http://...', likes: 0, __v: 0 },
      { _id: '6', title: 'Type wars', author: 'Robert C. Martin', url: 'http://...', likes: 2, __v: 0 }
    ]

    const expectedResult = {
      author: 'Robert C. Martin',
      blogs: 3
    }

    const result = listHelper.mostBlogs(blogs)
    assert.deepStrictEqual(result, expectedResult)
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    const blogs = []
    const result = listHelper.mostLikes(blogs)
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, returns that author and its total likes', () => {
    const listWithOneBlog = [
      {
        _id: '5a422aa71b54a676234d17f8',
        title: 'Go To Statement Considered Harmful',
        author: 'Edsger W. Dijkstra',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5,
        __v: 0
      }
    ]

    const expectedResult = {
      author: 'Edsger W. Dijkstra',
      likes: 5
    }

    const result = listHelper.mostLikes(listWithOneBlog)
    assert.deepStrictEqual(result, expectedResult)
  })

  test('finds the author with the highest aggregate total likes in a larger list', () => {
    const blogs = [
      { _id: '1', title: 'React patterns', author: 'Michael Chan', url: 'http://...', likes: 7, __v: 0 },
      { _id: '2', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'http://...', likes: 5, __v: 0 },
      { _id: '3', title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'http://...', likes: 12, __v: 0 },
      { _id: '4', title: 'First Class tests', author: 'Robert C. Martin', url: 'http://...', likes: 10, __v: 0 },
      { _id: '5', title: 'TDD harms architecture', author: 'Robert C. Martin', url: 'http://...', likes: 0, __v: 0 },
      { _id: '6', title: 'Type wars', author: 'Robert C. Martin', url: 'http://...', likes: 2, __v: 0 }
    ]

    const expectedResult = {
      author: 'Edsger W. Dijkstra',
      likes: 17
    }

    const result = listHelper.mostLikes(blogs)
    assert.deepStrictEqual(result, expectedResult)
  })
})
