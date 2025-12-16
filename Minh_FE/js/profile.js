import { request, buildQuery, renderAlert } from './api.js';
import { requireUserId, setUserSession } from './userState.js';

const infoList = document.getElementById('profile-info');
const form = document.getElementById('profile-update-form');
const messageEl = document.getElementById('profile-message');
let currentProfile = null;

const renderInfo = (profile) => {
  if (!infoList) return;
  
  // Hiển thị avatar ở trên
  const avatarDisplay = document.getElementById('profile-avatar-display');
  const avatarContainer = document.getElementById('profile-avatar-container');
  if (avatarDisplay && profile.anhDaiDien) {
    avatarDisplay.src = profile.anhDaiDien;
    avatarDisplay.style.display = 'block';
  } else if (avatarDisplay) {
    avatarDisplay.style.display = 'none';
  }
  
  infoList.innerHTML = `
    <li class="list-group-item d-flex justify-content-between">
      <span>Tên tài khoản</span>
      <strong>${profile.hoTen ?? 'Chưa cập nhật'}</strong>
    </li>
    <li class="list-group-item d-flex justify-content-between">
      <span>Email</span>
      <span>${profile.email ?? '-'}</span>
    </li>
    <li class="list-group-item d-flex justify-content-between">
      <span>Số điện thoại</span>
      <span>${profile.soDienThoai ?? '-'}</span>
    </li>
    <li class="list-group-item d-flex justify-content-between">
      <span>Địa chỉ</span>
      <span class="text-end">${profile.diaChi ?? '-'}</span>
    </li>
    <li class="list-group-item d-flex justify-content-between">
      <span>Ngày tạo</span>
      <span>${profile.ngayTao ? new Date(profile.ngayTao).toLocaleDateString('vi-VN') : '-'}</span>
    </li>
  `;
};

const fillForm = (profile) => {
  document.getElementById('profileHoTen').value = profile.hoTen ?? '';
  document.getElementById('profileSoDienThoai').value = profile.soDienThoai ?? '';
  document.getElementById('profileDiaChi').value = profile.diaChi ?? '';
  
  // Hiển thị ảnh đại diện hiện tại trong form nếu có
  const avatarDisplayForm = document.getElementById('profile-avatar-display-form');
  if (avatarDisplayForm && profile.anhDaiDien) {
    avatarDisplayForm.src = profile.anhDaiDien;
    avatarDisplayForm.style.display = 'block';
  } else if (avatarDisplayForm) {
    avatarDisplayForm.style.display = 'none';
  }
  
  // Reset preview container
  const avatarPreview = document.getElementById('avatar-preview');
  const avatarContainer = document.getElementById('avatar-preview-container');
  if (avatarContainer) {
    avatarContainer.style.display = 'none';
  }
};

// Xử lý preview ảnh khi chọn file
const handleAvatarChange = () => {
  const fileInput = document.getElementById('profileAnhDaiDien');
  const avatarPreview = document.getElementById('avatar-preview');
  const avatarContainer = document.getElementById('avatar-preview-container');
  
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      // Kiểm tra kích thước file (tối đa 5MB)
      if (file.size > 5 * 1024 * 1024) {
        renderAlert(messageEl, 'File ảnh quá lớn. Vui lòng chọn file nhỏ hơn 5MB', 'warning');
        fileInput.value = '';
        return;
      }
      
      // Kiểm tra loại file
      if (!file.type.startsWith('image/')) {
        renderAlert(messageEl, 'Vui lòng chọn file ảnh hợp lệ', 'warning');
        fileInput.value = '';
        return;
      }
      
      // Đọc file và hiển thị preview
      const reader = new FileReader();
      reader.onload = (event) => {
        avatarPreview.src = event.target.result;
        avatarContainer.style.display = 'block';
        // Ẩn avatar hiện tại khi có preview mới
        const avatarDisplayForm = document.getElementById('profile-avatar-display-form');
        if (avatarDisplayForm) {
          avatarDisplayForm.style.display = 'none';
        }
      };
      reader.readAsDataURL(file);
    } else {
      avatarContainer.style.display = 'none';
    }
  });
};

const loadProfile = async () => {
  try {
    const taiKhoanId = requireUserId();
    const response = await request(
      `/TaiKhoan/thong-tin${buildQuery({ taiKhoanId })}`
    );
    if (!response.data) {
      throw new Error('Không tìm thấy thông tin tài khoản');
    }
    currentProfile = response.data;
    renderInfo(currentProfile);
    fillForm(currentProfile);
    setUserSession(taiKhoanId, currentProfile.hoTen ?? '');
  } catch (error) {
    renderAlert(messageEl, error.message, 'danger');
  }
};

const handleUpdate = async (event) => {
  event.preventDefault();
  try {
    const taiKhoanId = requireUserId();
    const fileInput = document.getElementById('profileAnhDaiDien');
    const submitBtn = form.querySelector('button[type="submit"]');
    let anhDaiDien = null;
    
    // Disable button và hiển thị loading
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý...';
    }
    
    // Xử lý file ảnh nếu có
    if (fileInput?.files && fileInput.files.length > 0) {
      const file = fileInput.files[0];
      
      // Convert file thành base64 data URL
      anhDaiDien = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(new Error('Lỗi khi đọc file ảnh'));
        reader.readAsDataURL(file);
      });
    } else if (currentProfile?.anhDaiDien) {
      // Giữ nguyên ảnh cũ nếu không chọn ảnh mới
      anhDaiDien = currentProfile.anhDaiDien;
    }
    
    const payload = {
      hoTen: document.getElementById('profileHoTen').value || null,
      soDienThoai: document.getElementById('profileSoDienThoai').value || null,
      diaChi: document.getElementById('profileDiaChi').value || null,
      anhDaiDien: anhDaiDien,
    };

    renderAlert(messageEl, 'Đang upload ảnh và cập nhật thông tin...', 'info');
    
    await request(`/TaiKhoan/cap-nhat${buildQuery({ taiKhoanId })}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    
    renderAlert(messageEl, 'Đã cập nhật thông tin thành công', 'success');
    loadProfile();
    
    // Reset file input
    if (fileInput) {
      fileInput.value = '';
    }
  } catch (error) {
    renderAlert(messageEl, error.message, 'danger');
  } finally {
    // Enable button lại
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Lưu thay đổi';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loadProfile();
  form?.addEventListener('submit', handleUpdate);
  handleAvatarChange();
});

