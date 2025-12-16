import { request, renderAlert, showToast } from './api.js';

const form = document.getElementById('doiMatKhau-form');
const messageEl = document.getElementById('doiMatKhau-message');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const emailDisplay = document.getElementById('reset-email-display');

// Lấy email từ localStorage
const getEmail = () => {
  return localStorage.getItem('resetPasswordEmail') || '';
};

// Lấy OTP code từ localStorage (nếu có)
const getOTPCode = () => {
  return localStorage.getItem('otpCode') || '';
};

// Hiển thị email
const displayEmail = () => {
  const email = getEmail();
  if (email && emailDisplay) {
    emailDisplay.textContent = `Email: ${email}`;
  }
};

// Xử lý đổi mật khẩu
const handleResetPassword = async (event) => {
  event.preventDefault();
  const email = getEmail();
  const newPassword = newPasswordInput?.value?.trim() || '';
  const confirmPassword = confirmPasswordInput?.value?.trim() || '';

  if (!email) {
    renderAlert(messageEl, 'Không tìm thấy email. Vui lòng quay lại trang quên mật khẩu.', 'warning');
    setTimeout(() => {
      window.location.href = 'quenMatKhau.html';
    }, 2000);
    return;
  }

  // Validate mật khẩu
  if (!newPassword) {
    renderAlert(messageEl, 'Vui lòng nhập mật khẩu mới', 'warning');
    return;
  }

  if (newPassword.length < 6) {
    renderAlert(messageEl, 'Mật khẩu phải có ít nhất 6 ký tự', 'warning');
    return;
  }

  if (newPassword !== confirmPassword) {
    renderAlert(messageEl, 'Mật khẩu xác nhận không khớp', 'warning');
    return;
  }

  try {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Đang xử lý...';
    }

    // Gọi API đổi mật khẩu khi quên
    const response = await request('/TaiKhoan/doi-mat-khau-quen', {
      method: 'PUT',
      body: JSON.stringify({
        email: email,
        code: getOTPCode(), // Có thể cần lưu OTP code từ bước trước
        matKhauMoi: newPassword
      }),
    });

    showToast(response.message || 'Đổi mật khẩu thành công!', 'success');

    // Xóa email và OTP code khỏi localStorage
    localStorage.removeItem('resetPasswordEmail');
    localStorage.removeItem('otpCode');

    // Chuyển đến trang đăng nhập sau 2 giây
    setTimeout(() => {
      window.location.href = 'dangnhap.html';
    }, 2000);
  } catch (error) {
    renderAlert(messageEl, error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.', 'danger');
    
    // Reset button
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-key me-2"></i>Đổi mật khẩu';
    }
  }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  displayEmail();
  
  // Focus vào input mật khẩu mới
  if (newPasswordInput) {
    newPasswordInput.focus();
  }

  form?.addEventListener('submit', handleResetPassword);

  // Kiểm tra nếu không có email thì redirect về trang quên mật khẩu
  if (!getEmail()) {
    renderAlert(messageEl, 'Không tìm thấy email. Đang chuyển về trang quên mật khẩu...', 'warning');
    setTimeout(() => {
      window.location.href = 'quenMatKhau.html';
    }, 2000);
  }
});

