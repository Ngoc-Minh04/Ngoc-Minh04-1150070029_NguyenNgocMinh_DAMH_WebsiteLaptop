export const API_BASE_URL = 'http://localhost:5141/api';

export const buildQuery = (params = {}) => {
  const definedEntries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );
  if (!definedEntries.length) return '';
  const query = new URLSearchParams();
  definedEntries.forEach(([key, value]) => query.append(key, value));
  return `?${query.toString()}`;
};

export const request = async (endpoint, options = {}) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response
    .clone()
    .json()
    .catch(() => null);

  if (!response.ok) {
    const message = data?.message || `HTTP ${response.status}`;
    throw new Error(message);
  }

  return data;
};

export const renderJson = (element, value) => {
  if (!element) return;
  element.textContent = '';
  const pre = document.createElement('pre');
  pre.className = 'small mb-0';
  pre.textContent = JSON.stringify(value, null, 2);
  element.appendChild(pre);
};

export const renderAlert = (element, message, type = 'success') => {
  if (!element) return;
  element.innerHTML = `
    <div class="alert alert-${type} py-2 px-3 mb-0" role="alert">
      ${message}
    </div>
  `;
};

export const showToast = (message, type = 'success') => {
  // Tạo toast container nếu chưa có
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  // Tạo toast element
  const toastId = `toast-${Date.now()}`;
  const toast = document.createElement('div');
  toast.id = toastId;
  toast.className = `toast-notification toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');
  
  const iconMap = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill',
    info: 'bi-info-circle-fill',
  };
  
  toast.innerHTML = `
    <div class="toast-content">
      <i class="bi ${iconMap[type] || iconMap.success} me-2"></i>
      <span>${message}</span>
    </div>
    <button type="button" class="btn-close btn-close-white" aria-label="Close"></button>
  `;
  
  toastContainer.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Auto remove after 4 seconds
  const autoRemove = setTimeout(() => {
    removeToast(toast);
  }, 4000);
  
  // Manual close
  toast.querySelector('.btn-close')?.addEventListener('click', () => {
    clearTimeout(autoRemove);
    removeToast(toast);
  });
};

const removeToast = (toast) => {
  toast.classList.remove('show');
  setTimeout(() => {
    toast.remove();
  }, 300);
};

