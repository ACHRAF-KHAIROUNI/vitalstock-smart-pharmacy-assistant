import axios from 'axios';

// Base URL of the Spring Boot backend API (reads from env or uses DEV fallback/relative path when hosted together)
const API_BASE_URL = import.meta.env.VITE_API_URL || 
                     (import.meta.env.DEV ? 'http://localhost:8080/api' : '/api');

// Base URL for serving static images (empty string = relative to same origin, or DEV localhost fallback)
export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || 
                               (import.meta.env.DEV ? 'http://localhost:8080' : '');

// Create Axios Instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor to automatically add Bearer token to requests
apiClient.interceptors.request.use(
  (config) => {
    const saved = localStorage.getItem('vitalstock_user');
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (e) {
        console.error('Error parsing token from storage:', e);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor to globally handle 401 Unauthorized (expired/invalid sessions)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired session and reload ONLY if a session actually existed
      if (localStorage.getItem('vitalstock_user')) {
        localStorage.removeItem('vitalstock_user');
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

// Category Interface
export interface Category {
  id?: number;
  name: string;
  description?: string;
}

// Product Interface
export interface Product {
  id?: number;
  name: string;
  description?: string;
  barcode: string;
  price: number;
  stockQuantity: number;
  minStockAlert: number;
  expiryDate: string; // YYYY-MM-DD
  imageUrl?: string;
  category: Category;
}

// Health Check Response Interface
export interface HealthStatus {
  status: string;
  message: string;
}

// Category API calls
export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await apiClient.get<Category[]>('/categories');
    return response.data;
  },
  create: async (category: Category): Promise<Category> => {
    const response = await apiClient.post<Category>('/categories', category);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  },
};

// Product API calls
export const productApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>('/products');
    return response.data;
  },
  getById: async (id: number): Promise<Product> => {
    const response = await apiClient.get<Product>(`/products/${id}`);
    return response.data;
  },
  create: async (product: Product): Promise<Product> => {
    const response = await apiClient.post<Product>('/products', product);
    return response.data;
  },
  update: async (id: number, product: Product): Promise<Product> => {
    const response = await apiClient.put<Product>(`/products/${id}`, product);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/products/${id}`);
  },
  uploadImage: async (id: number, file: File): Promise<Product> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post<Product>(`${API_BASE_URL}/products/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  getLowStockAlerts: async (): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>('/products/alerts/low-stock');
    return response.data;
  },
  getExpiredAlerts: async (): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>('/products/alerts/expired');
    return response.data;
  },
};

// Health Check API call
export const healthApi = {
  getStatus: async (): Promise<HealthStatus> => {
    const response = await apiClient.get<HealthStatus>('/status');
    return response.data;
  },
};

// Sale and SaleItem Interfaces
export interface SaleItem {
  id?: number;
  product: Product;
  quantity: number;
  unitPrice?: number;
}

export interface Sale {
  id?: number;
  saleDate?: string;
  clientName?: string;
  prescriptionDetails?: string;
  totalAmount?: number;
  items: SaleItem[];
}

// Stock Movement Interface
export interface StockMovement {
  id?: number;
  product: Product;
  type: 'ENTREE' | 'SORTIE' | 'AJUSTEMENT';
  quantity: number;
  description?: string;
  movementDate: string;
}

// Sale API calls
export const saleApi = {
  create: async (sale: Sale): Promise<Sale> => {
    const response = await apiClient.post<Sale>('/sales', sale);
    return response.data;
  },
  getAll: async (): Promise<Sale[]> => {
    const response = await apiClient.get<Sale[]>('/sales');
    return response.data;
  },
};

// Stock Movement API calls
export const stockMovementApi = {
  getAll: async (): Promise<StockMovement[]> => {
    const response = await apiClient.get<StockMovement[]>('/stock-movements');
    return response.data;
  },
};

// User and authentication definitions
export interface User {
  id?: number;
  username: string;
  password?: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'SELLER';
  token?: string;
}

export const authApi = {
  login: async (credentials: { username: string; password?: string }): Promise<User> => {
    const response = await apiClient.post<User>('/auth/login', credentials);
    return response.data;
  }
};

export const userApi = {
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get<User[]>('/users');
    return response.data;
  },
  create: async (user: User): Promise<User> => {
    const response = await apiClient.post<User>('/users', user);
    return response.data;
  },
  update: async (id: number, user: User): Promise<User> => {
    const response = await apiClient.put<User>(`/users/${id}`, user);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  }
};

export const chatApi = {
  chat: async (history: { sender: string; text: string }[]): Promise<string> => {
    const response = await apiClient.post<{ response: string }>('/chat', { history });
    return response.data.response;
  }
};

export default apiClient;
