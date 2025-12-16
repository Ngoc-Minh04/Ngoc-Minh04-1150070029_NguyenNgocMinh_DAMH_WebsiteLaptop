import { request, renderAlert } from './api.js';

const form = document.getElementById('quenMatKhau-form');
const messageEl = document.getElementById('quenMatKhau-message');

const handleForgotPassword = async (event) => {
  event.preventDefault();
  const email = document.getElementById('resetEmail')?.value || '';

  if (!email) {
    renderAlert(messageEl, 'Vui lòng nhập email', 'warning');
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    renderAlert(messageEl, 'Email không hợp lệ', 'warning');
    return;
  }

  try {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Đang gửi...';
    }

    // Gọi API gửi OTP
    const response = await request('/TaiKhoan/gui-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    
    // Kiểm tra response
    if (response && (response.code === 200 || response.message)) {
      renderAlert(
        messageEl,
        response.message || 'Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra email.',
        'success'
      );
      
      // Reset form
      form.reset();
      
      // Lưu email vào localStorage để dùng ở trang xác thực OTP
      localStorage.setItem('resetPasswordEmail', email);
      
      // Chuyển đến trang xác thực OTP sau 2 giây
      setTimeout(() => {
        window.location.href = 'xacthucotp.html';
      }, 2000);
    } else {
      throw new Error('Không nhận được phản hồi từ server');
    }
  } catch (error) {
    renderAlert(messageEl, error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.', 'danger');
    
    // Reset button
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-envelope me-2"></i>Gửi mã OTP';
    }
  }
};

form?.addEventListener('submit', handleForgotPassword);

