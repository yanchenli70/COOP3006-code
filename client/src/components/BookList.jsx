import React, { useState, useEffect } from 'react';
import { booksAPI, borrowingsAPI } from '../services/api';
import BookForm from './BookForm';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await booksAPI.getBooks({ page, limit: 10, search: searchTerm });
      setBooks(response.books);
      setTotalPages(response.pagination.pages);
    } catch (error) {
      setMessage(error.message || 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [page, searchTerm]);

  // 监听 WebSocket 消息
  useEffect(() => {
    const handler = (e) => {
      const msg = e.detail;
      if (msg.action === 'borrow' || msg.action === 'return') {
        fetchBooks();
      }
    };
    window.addEventListener('ws-message', handler);
    return () => window.removeEventListener('ws-message', handler);
  }, [page, searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  const handleBorrow = async (bookId) => {
    try {
      await borrowingsAPI.borrowBook(bookId);
      setMessage('Borrowed successfully!');
      fetchBooks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to borrow');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    
    try {
      await booksAPI.deleteBook(bookId);
      setMessage('Deleted successfully!');
      fetchBooks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to delete');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="container">
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h1>Book List</h1>
        <div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Add Book
          </button>
        </div>
      </div>

      {message && (
        <div className={`alert ${message.includes('successfully') || message.includes('Success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      {/* 搜索框 */}
      <div className="card">
        <form onSubmit={handleSearch}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Search by title, author or ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ marginRight: '10px', width: 'calc(100% - 100px)', display: 'inline-block' }}
            />
            <button type="submit" className="btn btn-primary" style={{ width: '90px' }}>
              Search
            </button>
          </div>
        </form>
      </div>

      {/* 图书列表 */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : books.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          No books available
        </div>
      ) : (
        <>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Total Copies</th>
                  <th>Available Copies</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn}</td>
                    <td>{book.totalCopies}</td>
                    <td>
                      <span className={`badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>
                        {book.availableCopies}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          className="btn btn-success"
                          onClick={() => handleBorrow(book._id)}
                          disabled={book.availableCopies === 0}
                        >
                          {book.availableCopies > 0 ? 'Borrow' : 'Out of Stock'}
                        </button>
                        <button 
                          className="btn btn-danger"
                          onClick={() => handleDelete(book._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span style={{ lineHeight: '38px' }}>
                Page {page} of {totalPages}
              </span>
              <button 
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showForm && <BookForm onClose={() => { setShowForm(false); fetchBooks(); }} />}
    </div>
  );
};

export default BookList;

