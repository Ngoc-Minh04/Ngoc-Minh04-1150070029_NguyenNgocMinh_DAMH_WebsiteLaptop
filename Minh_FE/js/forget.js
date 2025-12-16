import { request, showToast } from './api.js';

let currentStep = 1;
let userEmail = '';

// Các element
const step1Form = document.getElementById('step1-form');
const step2Form = document.getElementById('step2-form');
const step3Form = document.getElementById('step3-form');
const step1Message = document.getElementById('step1-message');
const step2Message = document.getElementById('step2-message');
const step3Message = document.getElementById('step3-message');
const forgetEmailInput = document.getElementById('forgetEmail');
const otpCodeInput = document.getElementById('otpCode');
const emailDisplay = document.getElementById('email-display');
const resendOtpBtn = document.getElementById('resend-otp-btn');

// Hàm chuyển bước
const goToStep = (step) => {
  // Ẩn tất cả các bước
  document.querySelectorAll('.step-content').forEach((el) => {
    el.classList.add('hidden');
  });

  // Hiển thị bước hiện tại
  const currentStepEl = document.getElementById(`step${step}`);
  if (currentStepEl) {
    currentStepEl.classList.remove('hidden');
  }

  // Cập nhật step indicator
  document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
    const stepNum = index + 1;
    indicator.classList.remove('step-active', 'step-completed');
    
    if (stepNum < step) {
      indicator.classList.add('step-completed');
      indicator.innerHTML = '<i class="bi bi-check"></i>';
    } else if (stepNum === step) {
      indicator.classList.add('step-active');
      indicator.textContent = stepNum;
    } else {
      indicator.textContent = stepNum;
    }
  });

  currentStep = step;
};

// Bước 1: Gửi mã OTP
step1Form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = forgetEmailInput?.value?.trim() || '';

  if (!email) {
    showMessage(step1Message, 'Vui lòng nhập email', 'danger');
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showMessage(step1Message, 'Email không hợp lệ', 'danger');
    return;
  }

  try {
    showMessage(step1Message, 'Đang gửi mã OTP...', 'info');
    
    const response = await request('/TaiKhoan/gui-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });

    if (response.code === 200) {
      userEmail = email;
      emailDisplay.textContent = email;
      showToast('Mã OTP đã được gửi đến email của bạn', 'success');
      showMessage(step1Message, '', '');
      goToStep(2);
    } else {
      throw new Error(response.message || 'Không thể gửi mã OTP');
    }
  } catch (error) {
    showMessage(step1Message, error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.', 'danger');
    showToast(error.message || 'Gửi mã OTP thất bại', 'danger');
  }
});

// Bước 2: Xác nhận OTP
step2Form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = otpCodeInput?.value?.trim() || '';

  if (!code) {
    showMessage(step2Message, 'Vui lòng nhập mã OTP', 'danger');
    return;
  }

  if (code.length !== 6) {
    showMessage(step2Message, 'Mã OTP phải có 6 số', 'danger');
    return;
  }

  if (!userEmail) {
    showMessage(step2Message, 'Không tìm thấy email. Vui lòng quay lại bước 1.', 'danger');
    return;
  }

  try {
    showMessage(step2Message, 'Đang xác nhận mã OTP...', 'info');
    
    const response = await request('/TaiKhoan/xac-nhan-otp', {
      method: 'POST',
      body: JSON.stringify({ email: userEmail, code }),
    });

    if (response.code === 200) {
      showToast('Xác nhận mã OTP thành công', 'success');
      showMessage(step2Message, '', '');
      goToStep(3);
    } else {
      throw new Error(response.message || 'Mã OTP không đúng');
    }
  } catch (error) {
    showMessage(step2Message, error.message || 'Mã OTP không đúng. Vui lòng thử lại.', 'danger');
    showToast(error.message || 'Xác nhận OTP thất bại', 'danger');
  }
});

// Gửi lại mã OTP
resendOtpBtn?.addEventListener('click', async () => {
  if (!userEmail) {
    showToast('Không tìm thấy email. Vui lòng quay lại bước 1.', 'warning');
    return;
  }

  try {
    resendOtpBtn.disabled = true;
    resendOtpBtn.textContent = 'Đang gửi...';
    
    const response = await request('/TaiKhoan/gui-otp', {
      method: 'POST',
      body: JSON.stringify({ email: userEmail }),
    });

    if (response.code === 200) {
      showToast('Mã OTP mới đã được gửi đến email của bạn', 'success');
      otpCodeInput.value = '';
      otpCodeInput.focus();
    } else {
      throw new Error(response.message || 'Không thể gửi lại mã OTP');
    }
  } catch (error) {
    showToast(error.message || 'Gửi lại mã OTP thất bại', 'danger');
  } finally {
    resendOtpBtn.disabled = false;
    resendOtpBtn.textContent = 'Gửi lại mã';
  }
});

// Bước 3: Đổi mật khẩu
step3Form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const newPassword = document.getElementById('newPassword')?.value || '';
  const confirmPassword = document.getElementById('confirmPassword')?.value || '';

  if (!newPassword || !confirmPassword) {
    showMessage(step3Message, 'Vui lòng nhập đầy đủ thông tin', 'danger');
    return;
  }

  if (newPassword.length < 6) {
    showMessage(step3Message, 'Mật khẩu phải có ít nhất 6 ký tự', 'danger');
    return;
  }

  if (newPassword !== confirmPassword) {
    showMessage(step3Message, 'Mật khẩu xác nhận không khớp', 'danger');
    return;
  }

  if (!userEmail) {
    showMessage(step3Message, 'Không tìm thấy email. Vui lòng quay lại bước 1.', 'danger');
    return;
  }

  // Lấy mã OTP từ bước 2
  const otpCode = otpCodeInput?.value?.trim() || '';
  if (!otpCode) {
    showMessage(step3Message, 'Vui lòng quay lại bước 2 để xác nhận mã OTP', 'danger');
    return;
  }

  try {
    showMessage(step3Message, 'Đang đổi mật khẩu...', 'info');
    
    const response = await request('/TaiKhoan/doi-mat-khau-quen', {
      method: 'PUT',
      body: JSON.stringify({
        email: userEmail,
        code: otpCode,
        matKhauMoi: newPassword,
      }),
    });

    if (response.code === 200) {
      showToast('Đổi mật khẩu thành công!', 'success');
      showMessage(step3Message, 'Đổi mật khẩu thành công! Đang chuyển đến trang đăng nhập...', 'success');
      
      // Chuyển đến trang đăng nhập sau 2 giây
      setTimeout(() => {
        window.location.href = './dangnhap.html';
      }, 2000);
    } else {
      throw new Error(response.message || 'Không thể đổi mật khẩu');
    }
  } catch (error) {
    showMessage(step3Message, error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.', 'danger');
    showToast(error.message || 'Đổi mật khẩu thất bại', 'danger');
  }
});

// Hàm hiển thị message
const showMessage = (element, message, type) => {
  if (!element) return;
  
  if (!message) {
    element.innerHTML = '';
    element.className = 'mt-4 text-center text-[1.3rem]';
    return;
  }

  const colors = {
    success: 'text-green-400',
    danger: 'text-red-400',
    warning: 'text-yellow-400',
    info: 'text-blue-400',
  };

  element.className = `mt-4 text-center text-[1.3rem] ${colors[type] || 'text-white/70'}`;
  element.textContent = message;
};

// Tự động focus vào input OTP khi chuyển đến bước 2
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
      const step2 = document.getElementById('step2');
      if (step2 && !step2.classList.contains('hidden') && otpCodeInput) {
        setTimeout(() => {
          otpCodeInput.focus();
        }, 100);
      }
    }
  });
});

const step2El = document.getElementById('step2');
if (step2El) {
  observer.observe(step2El, { attributes: true });
}

// Format OTP input (chỉ cho phép số)
otpCodeInput?.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '');
});

// Enter key để submit form
forgetEmailInput?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    step1Form?.requestSubmit();
  }
});

otpCodeInput?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    step2Form?.requestSubmit();
  }
});

