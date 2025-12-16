import { request, renderAlert } from './api.js';

const form = document.getElementById('dangky-form');
const messageEl = document.getElementById('dangky-message');

const handleRegister = async (event) => {
  event.preventDefault();
  const payload = {
    hoTen: document.getElementById('registerHoTen')?.value || '',
    email: document.getElementById('registerEmail')?.value || '',
    matKhau: document.getElementById('registerMatKhau')?.value || '',
    soDienThoai: document.getElementById('registerSoDienThoai')?.value || '',
    diaChi: document.getElementById('registerDiaChi')?.value || '',
  };

  if (!payload.hoTen || !payload.email || !payload.matKhau) {
    renderAlert(messageEl, 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu', 'warning');
    return;
  }

  try {
    const response = await request('/TaiKhoan/dang-ky', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    renderAlert(
      messageEl,
      `Đăng ký thành công! ID mới: #${response.idTaiKhoan}. Bạn có thể đăng nhập ngay.`,
      'success'
    );
    form.reset();
    setTimeout(() => {
      window.location.href = 'dangnhap.html';
    }, 1000);
  } catch (error) {
    renderAlert(messageEl, error.message, 'danger');
  }
};

form?.addEventListener('submit', handleRegister);

