import { request, renderAlert, showToast } from './api.js';

const form = document.getElementById('xacthucotp-form');
const messageEl = document.getElementById('xacthucotp-message');
const otpCodeInput = document.getElementById('otpCode');
const emailDisplay = document.getElementById('otp-email-display');
const resendOtpLink = document.getElementById('resendOtpLink');

// Lấy email từ localStorage
const getEmail = () => {
  return localStorage.getItem('resetPasswordEmail') || '';
};

// Hiển thị email
const displayEmail = () => {
  const email = getEmail();
  if (email && emailDisplay) {
    emailDisplay.textContent = `Email: ${email}`;
  }
};

// Chỉ cho phép nhập số
otpCodeInput?.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g, '');
});

// Xử lý xác thực OTP
const handleVerifyOTP = async (event) => {
  event.preventDefault();
  const email = getEmail();
  const code = otpCodeInput?.value?.trim() || '';

  if (!email) {
    renderAlert(messageEl, 'Không tìm thấy email. Vui lòng quay lại trang quên mật khẩu.', 'warning');
    setTimeout(() => {
      window.location.href = 'quenMatKhau.html';
    }, 2000);
    return;
  }

  if (!code) {
    renderAlert(messageEl, 'Vui lòng nhập mã OTP', 'warning');
    return;
  }

  if (code.length !== 6) {
    renderAlert(messageEl, 'Mã OTP phải có 6 số', 'warning');
    return;
  }

  try {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Đang xác thực...';
    }

    // Gọi API xác nhận OTP
    const response = await request('/TaiKhoan/xac-nhan-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });

    showToast(response.message || 'Xác thực OTP thành công!', 'success');

    // Lưu OTP code vào localStorage để dùng ở trang đổi mật khẩu
    localStorage.setItem('otpCode', code);

    // Chuyển đến trang đổi mật khẩu sau 1.5 giây
    setTimeout(() => {
      window.location.href = 'doiMatKhau.html';
    }, 1500);
  } catch (error) {
    renderAlert(messageEl, error.message || 'Mã OTP không đúng. Vui lòng thử lại.', 'danger');
    
    // Reset button
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-shield-check me-2"></i>Xác thực OTP';
    }
    
    // Clear OTP input
    if (otpCodeInput) {
      otpCodeInput.value = '';
      otpCodeInput.focus();
    }
  }
};

// Xử lý gửi lại OTP
const handleResendOTP = async (event) => {
  event.preventDefault();
  const email = getEmail();

  if (!email) {
    showToast('Không tìm thấy email. Vui lòng quay lại trang quên mật khẩu.', 'warning');
    setTimeout(() => {
      window.location.href = 'quenMatKhau.html';
    }, 2000);
    return;
  }

  try {
    // Disable link
    if (resendOtpLink) {
      resendOtpLink.style.pointerEvents = 'none';
      resendOtpLink.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Đang gửi...';
    }

    // Gọi API gửi lại OTP
    const response = await request('/TaiKhoan/gui-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });

    showToast(response.message || 'Mã OTP mới đã được gửi đến email của bạn.', 'success');

    // Clear OTP input
    if (otpCodeInput) {
      otpCodeInput.value = '';
      otpCodeInput.focus();
    }
  } catch (error) {
    showToast(error.message || 'Không thể gửi lại mã OTP. Vui lòng thử lại sau.', 'danger');
  } finally {
    // Enable link lại sau 3 giây
    setTimeout(() => {
      if (resendOtpLink) {
        resendOtpLink.style.pointerEvents = 'auto';
        resendOtpLink.innerHTML = '<i class="bi bi-arrow-clockwise me-2"></i>Gửi lại mã OTP';
      }
    }, 3000);
  }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  displayEmail();
  
  // Focus vào input OTP
  if (otpCodeInput) {
    otpCodeInput.focus();
  }

  form?.addEventListener('submit', handleVerifyOTP);
  resendOtpLink?.addEventListener('click', handleResendOTP);

  // Kiểm tra nếu không có email thì redirect về trang quên mật khẩu
  if (!getEmail()) {
    renderAlert(messageEl, 'Không tìm thấy email. Đang chuyển về trang quên mật khẩu...', 'warning');
    setTimeout(() => {
      window.location.href = 'quenMatKhau.html';
    }, 2000);
  }
});

