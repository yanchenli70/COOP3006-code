import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { app } from '../server.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

dotenv.config();

describe('Books API', () => {
  let authToken;
  let testUser;

  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/book-management-test';
    try {
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(mongoUri);
      }
    } catch (error) {
      console.error('MongoDB connection error:', error);
    }
  });

  afterAll(async () => {
    try {
      await Book.deleteMany({});
      await User.deleteMany({});
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  });

  beforeEach(async () => {
    await Book.deleteMany({});
    await User.deleteMany({});

    // Create test user and token
    testUser = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    authToken = jwt.sign(
      { userId: testUser._id },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '7d' }
    );
  });

  describe('GET /api/books', () => {
    it('should get empty books list', async () => {
      const response = await request(app)
        .get('/api/books');

      expect(response.status).toBe(200);
      expect(response.body.books).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });

    it('should get books list with pagination', async () => {
      await Book.create([
        { title: 'Book 1', author: 'Author 1', isbn: '1234567890', totalCopies: 5 },
        { title: 'Book 2', author: 'Author 2', isbn: '0987654321', totalCopies: 3 }
      ]);

      const response = await request(app)
        .get('/api/books?page=1&limit=10');

      expect(response.status).toBe(200);
      expect(response.body.books).toHaveLength(2);
      expect(response.body.pagination.total).toBe(2);
    });
  });

  describe('POST /api/books', () => {
    it('should create a new book with authentication', async () => {
      const response = await request(app)
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Book',
          author: 'Test Author',
          isbn: '1234567890123',
          description: 'Test description',
          totalCopies: 10
        });

      expect(response.status).toBe(201);
      expect(response.body.book.title).toBe('Test Book');
      expect(response.body.book.author).toBe('Test Author');
      expect(response.body.book.availableCopies).toBe(10);
    });

    it('should not create book without authentication', async () => {
      const response = await request(app)
        .post('/api/books')
        .send({
          title: 'Test Book',
          author: 'Test Author',
          isbn: '1234567890123',
          totalCopies: 10
        });

      expect(response.status).toBe(401);
    });
  });
});
