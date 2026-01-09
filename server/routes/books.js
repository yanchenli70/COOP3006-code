import express from 'express';
import Book from '../models/Book.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// 获取图书列表（支持分页和搜索）
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const searchCondition = search
      ? {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } },
            { isbn: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    const books = await Book.find(searchCondition)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Book.countDocuments(searchCondition);

    res.json({
      books,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to fetch books', 
      error: error.message 
    });
  }
});

// 获取单本图书
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to get book information', 
      error: error.message 
    });
  }
});

// 创建新图书
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, author, isbn, description, totalCopies } = req.body;

    if (!title || !author || !isbn || !totalCopies) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({ message: 'This ISBN already exists' });
    }

    const book = new Book({
      title,
      author,
      isbn,
      description: description || '',
      totalCopies,
      availableCopies: totalCopies
    });

    await book.save();

    res.status(201).json({
      message: 'Book created successfully',
      book
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to create book', 
      error: error.message 
    });
  }
});

// 删除图书
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to delete book', 
      error: error.message 
    });
  }
});

export default router;

