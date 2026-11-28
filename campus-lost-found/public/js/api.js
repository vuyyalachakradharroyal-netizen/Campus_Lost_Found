// API Helper Module
const API_BASE = '/api';

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>\"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

const getToken = () => localStorage.getItem('token');
const getUser = () => {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
};

const setAuth = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

const isLoggedIn = () => !!getToken();
const isAdmin = () => getUser()?.role === 'admin';

async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// Auth
const authAPI = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body }),
  me: () => apiRequest('/auth/me')
};

// Items
const itemsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/items?${query}`);
  },
  getRecent: () => apiRequest('/items/recent'),
  getOne: (id) => apiRequest(`/items/${id}`),
  create: (body) => apiRequest('/items', { method: 'POST', body }),
  update: (id, body) => apiRequest(`/items/${id}`, { method: 'PUT', body }),
  delete: (id) => apiRequest(`/items/${id}`, { method: 'DELETE' }),
  myListings: () => apiRequest('/items/my/listings')
};

// Claims
const claimsAPI = {
  create: (body) => apiRequest('/claims', { method: 'POST', body }),
  myClaims: () => apiRequest('/claims/my'),
  received: () => apiRequest('/claims/received'),
  review: (id, body) => apiRequest(`/claims/${id}/review`, { method: 'PUT', body }),
  all: () => apiRequest('/claims')
};

// Admin
const adminAPI = {
  stats: () => apiRequest('/admin/stats'),
  items: () => apiRequest('/admin/items'),
  updateItem: (id, body) => apiRequest(`/admin/items/${id}`, { method: 'PUT', body }),
  users: () => apiRequest('/admin/users')
};

// UI Helpers
function showAlert(message, type = 'success', containerId = 'alert-container') {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${escapeHTML(type)}">${escapeHTML(message)}</div>`;
  setTimeout(() => { container.innerHTML = ''; }, 4000);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function updateNavbar() {
  const authLinks = document.getElementById('auth-links');
  const userLinks = document.getElementById('user-links');
  if (!authLinks || !userLinks) return;

  if (isLoggedIn()) {
    const user = getUser();
    authLinks.classList.add('hidden');
    userLinks.classList.remove('hidden');
    const nameEl = document.getElementById('user-name');
    if (nameEl) nameEl.textContent = user.name.split(' ')[0];
    
    const adminLink = document.getElementById('admin-link');
    if (adminLink) {
      adminLink.classList.toggle('hidden', !isAdmin());
    }
  } else {
    authLinks.classList.remove('hidden');
    userLinks.classList.add('hidden');
  }
}

function logout() {
  clearAuth();
  window.location.href = '/index.html';
}

// Init navbar on every page
document.addEventListener('DOMContentLoaded', updateNavbar);
