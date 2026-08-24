import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to inject Token Authentication header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// AUTHENTICATION APIs
export const registerUser = async (userData) => {
  // expects { name, email, password, confirm_password }
  const response = await api.post('/auth/register/', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  // expects { username/email, password }
  const response = await api.post('/auth/login/', credentials);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post('/auth/logout/');
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me/');
  return response.data;
};


// CONTACT MESSAGES
export const submitContactMessage = async (data) => {
  const response = await api.post('/contact/messages/', data);
  return response.data;
};

export const getContactMessages = async () => {
  const response = await api.get('/contact/messages/');
  return response.data;
};

export const markContactMessageRead = async (id) => {
  const response = await api.patch(`/contact/messages/${id}/`, { is_read: true });
  return response.data;
};

export const getUnreadMessageCount = async () => {
  const response = await api.get('/contact/messages/unread_count/');
  return response.data;
};


// PROFILE APIs
export const getMyProfile = async () => {
  const response = await api.get('/profiles/me/');
  return response.data;
};

export const updateMyProfile = async (data) => {
  const response = await api.put('/profiles/me/', data);
  return response.data;
};


// PRODUCT/MENU APIs
export const getCategories = async () => {
  return [
    { id: 'COLD_DRINK', name: 'Cold Drinks' },
    { id: 'ICE_CREAM', name: 'Ice Cream' },
    { id: 'COCO', name: 'Coco' },
    { id: 'MILKSHAKE', name: 'Milkshakes' },
    { id: 'LASSI', name: 'Lassi' }
  ];
};

export const getProducts = async (params = {}) => {
  const response = await api.get('/products/', { params });
  return response.data;
};

export const getCustomerMenu = async () => {
  const response = await api.get('/products/customer_menu/');
  return response.data;
};

// Shopkeeper Product CRUD
export const addProduct = async (formData) => {
  // expects FormData for file upload
  const response = await api.post('/products/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const editProduct = async (id, formData) => {
  const response = await api.patch(`/products/${id}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}/`);
  return response.data;
};


// ORDERS APIs
export const getOrders = async () => {
  const response = await api.get('/orders/');
  return response.data;
};

export const createOrder = async (orderData) => {
  // expects { items: [ { product: id, quantity: n }, ... ] }
  const response = await api.post('/orders/', orderData);
  return response.data;
};

export const acceptOrder = async (id) => {
  const response = await api.post(`/orders/${id}/accept/`);
  return response.data;
};

export const rejectOrder = async (id) => {
  const response = await api.post(`/orders/${id}/reject/`);
  return response.data;
};

export const completeOrder = async (id) => {
  const response = await api.post(`/orders/${id}/complete/`);
  return response.data;
};


// OFFERS APIs
export const getOffers = async () => {
  const response = await api.get('/offers/');
  return response.data;
};

export const getActiveOffers = async () => {
  const response = await api.get('/offers/active_offers/');
  return response.data;
};

// Shopkeeper Offer CRUD
export const addOffer = async (offerData) => {
  const response = await api.post('/offers/', offerData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const editOffer = async (id, offerData) => {
  const response = await api.patch(`/offers/${id}/`, offerData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteOffer = async (id) => {
  const response = await api.delete(`/offers/${id}/`);
  return response.data;
};


// SHOP LOCATION APIs
export const getShopLocation = async () => {
  const response = await api.get('/shop-location/');
  return response.data;
};

export const updateShopLocation = async (data) => {
  const response = await api.put('/shop-location/', data);
  return response.data;
};

// PAYMENT SETTINGS APIs
export const getPaymentSettings = async () => {
  const response = await api.get('/payment-settings/');
  return response.data;
};

export const updatePaymentSettings = async (formData) => {
  const response = await api.put('/payment-settings/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateOrderPaymentStatus = async (id, statusValue) => {
  const response = await api.patch(`/orders/${id}/`, { payment_status: statusValue });
  return response.data;
};

export default api;
