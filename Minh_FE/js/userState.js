import { API_BASE_URL } from './api.js';

const USER_ID_KEY = 'shop_user_id';
const USER_NAME_KEY = 'shop_user_name';

export const getUserId = () => {
  const value = localStorage.getItem(USER_ID_KEY);
  return value ? Number(value) : null;
};

export const getUserName = () => localStorage.getItem(USER_NAME_KEY);

export const setUserSession = (id, name) => {
  if (id === null || id === undefined) {
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(USER_NAME_KEY);
  } else {
    localStorage.setItem(USER_ID_KEY, id.toString());
    if (name) {
      localStorage.setItem(USER_NAME_KEY, name);
    }
  }
  syncUserNav();
};

export const clearUserId = () => {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_NAME_KEY);
  syncUserNav();
};

export const requireUserId = () => {
  const id = getUserId();
  if (!id) {
    throw new Error('Bạn cần đăng nhập để thực hiện hành động này');
  }
  return id;
};

// Lấy ảnh đại diện từ API
const getUserAvatar = async (userId) => {
  if (!userId) return null;
  try {
    const response = await fetch(`${API_BASE_URL || 'http://localhost:5141/api'}/TaiKhoan/thong-tin?taiKhoanId=${userId}`);
    const data = await response.json();
    return data?.data?.anhDaiDien || null;
  } catch (error) {
    console.error('Error loading user avatar:', error);
    return null;
  }
};

export const syncUserNav = async () => {
  const statusLink = document.getElementById('userStatusLink');
  const logoutBtn = document.getElementById('logoutBtn');
  const heroUserEl = document.getElementById('heroUserId');
  const id = getUserId();
  const name = getUserName();
  const greeting = name || (id ? `Tài khoản #${id}` : null);

  // Tìm hoặc tạo container cho user avatar và name
  let userContainer = document.getElementById('navbarUserContainer');
  if (!userContainer && statusLink) {
    // Tạo container mới
    userContainer = document.createElement('div');
    userContainer.id = 'navbarUserContainer';
    userContainer.className = 'navbar-user-container';
    
    // Tạo avatar element
    const avatarImg = document.createElement('img');
    avatarImg.id = 'navbarUserAvatar';
    avatarImg.className = 'navbar-user-avatar';
    avatarImg.alt = 'Avatar';
    avatarImg.style.display = 'none';
    
    // Tạo name element
    const nameSpan = document.createElement('span');
    nameSpan.id = 'navbarUserName';
    nameSpan.className = 'navbar-user-name';
    
    userContainer.appendChild(avatarImg);
    userContainer.appendChild(nameSpan);
    
    // Chèn vào trước statusLink
    statusLink.parentElement.insertBefore(userContainer, statusLink);
  }

  if (statusLink) {
    if (greeting) {
      // Ẩn text trong link, chỉ dùng để navigation
      statusLink.textContent = '';
      statusLink.href = './profile.html';
      statusLink.style.display = 'none'; // Ẩn link cũ
      
      // Hiển thị avatar và name trong container
      if (userContainer) {
        const avatarImg = document.getElementById('navbarUserAvatar');
        const nameSpan = document.getElementById('navbarUserName');
        
        if (nameSpan) {
          nameSpan.textContent = greeting;
          nameSpan.onclick = () => window.location.href = './profile.html';
          nameSpan.style.cursor = 'pointer';
        }
        
        // Load avatar
        if (avatarImg && id) {
          const avatarUrl = await getUserAvatar(id);
          if (avatarUrl) {
            avatarImg.src = avatarUrl;
            avatarImg.style.display = 'block';
            avatarImg.onclick = () => window.location.href = './profile.html';
            avatarImg.style.cursor = 'pointer';
          } else {
            avatarImg.style.display = 'none';
          }
        }
        
        userContainer.style.display = 'flex';
      }
    } else {
      // Chưa đăng nhập
      if (userContainer) {
        userContainer.style.display = 'none';
      }
      statusLink.textContent = 'Đăng nhập';
      statusLink.href = './dangnhap.html';
      statusLink.style.display = 'block';
      statusLink.classList.remove('text-warning', 'fw-semibold');
    }
  }

  if (heroUserEl) {
    heroUserEl.textContent = greeting || '-';
  }

  if (logoutBtn) {
    if (id) {
      logoutBtn.classList.remove('d-none');
      logoutBtn.disabled = false;
    } else {
      logoutBtn.classList.add('d-none');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  syncUserNav();
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearUserId();
      window.location.href = 'dangnhap.html';
    });
  }
});

