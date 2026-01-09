import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { authAPI, booksAPI } from '../services/api';

// Mock axios
vi.mock('axios');
const mockedAxios = axios;

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('authAPI', () => {
    it('should call register endpoint', async () => {
      const mockResponse = {
        data: {
          token: 'test-token',
          user: { id: '1', username: 'testuser', email: 'test@example.com' }
        }
      };

      mockedAxios.create.mockReturnValue({
        post: vi.fn().mockResolvedValue(mockResponse),
        get: vi.fn(),
        delete: vi.fn(),
        put: vi.fn()
      });

      const api = await import('../services/api.js');
      await api.authAPI.register({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

      expect(mockedAxios.create).toHaveBeenCalled();
    });
  });

  describe('booksAPI', () => {
    it('should call getBooks with params', async () => {
      const mockResponse = {
        data: {
          books: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 0 }
        }
      };

      const mockGet = vi.fn().mockResolvedValue(mockResponse);
      mockedAxios.create.mockReturnValue({
        post: vi.fn(),
        get: mockGet,
        delete: vi.fn(),
        put: vi.fn()
      });

      const api = await import('../services/api.js');
      await api.booksAPI.getBooks({ page: 1, limit: 10, search: 'test' });

      expect(mockGet).toHaveBeenCalledWith('/books', { params: { page: 1, limit: 10, search: 'test' } });
    });
  });
});
