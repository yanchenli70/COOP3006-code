import React, { useState, useEffect } from 'react';
import { borrowingsAPI } from '../services/api';

const MyBorrowings = () => {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchBorrowings = async () => {
    try {
      setLoading(true);
      const data = await borrowingsAPI.getMyBorrowings();
      setBorrowings(data);
    } catch (error) {
      setMessage(error.message || 'Failed to fetch borrowings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowings();
  }, []);

  // 监听 WebSocket 消息
  useEffect(() => {
    const handler = (e) => {
      const msg = e.detail;
      if (msg.action === 'borrow' || msg.action === 'return') {
        fetchBorrowings();
      }
    };
    window.addEventListener('ws-message', handler);
    return () => window.removeEventListener('ws-message', handler);
  }, []);

  const handleReturn = async (borrowingId) => {
    if (!window.confirm('Are you sure you want to return this book?')) return;

    try {
      await borrowingsAPI.returnBook(borrowingId);
      setMessage('Returned successfully!');
      fetchBorrowings();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to return');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US');
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '20px' }}>My Borrowings</h1>

      {message && (
        <div className={`alert ${message.includes('successfully') || message.includes('Success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : borrowings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          No borrowings found
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Borrow Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrowings.map((borrowing) => (
                <tr key={borrowing._id}>
                  <td>{borrowing.book?.title || '-'}</td>
                  <td>{borrowing.book?.author || '-'}</td>
                  <td>{borrowing.book?.isbn || '-'}</td>
                  <td>{formatDate(borrowing.borrowDate)}</td>
                  <td>{formatDate(borrowing.returnDate)}</td>
                  <td>
                    <span className={`badge ${borrowing.status === 'borrowed' ? 'badge-info' : 'badge-success'}`}>
                      {borrowing.status === 'borrowed' ? 'Borrowed' : 'Returned'}
                    </span>
                  </td>
                  <td>
                    {borrowing.status === 'borrowed' && (
                      <button 
                        className="btn btn-success"
                        onClick={() => handleReturn(borrowing._id)}
                      >
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyBorrowings;

