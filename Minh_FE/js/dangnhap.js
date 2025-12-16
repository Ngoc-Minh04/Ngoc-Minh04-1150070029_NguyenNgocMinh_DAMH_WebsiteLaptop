import { request, renderAlert } from './api.js';
import { setUserSession } from './userState.js';

const form = document.getElementById('dangnhap-form');
const messageEl = document.getElementById('dangnhap-message');

const handleLogin = async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail')?.value || '';
  const password = document.getElementById('loginMatKhau')?.value || '';

  if (!email || !password) {
    renderAlert(messageEl, 'Vui lòng nhập email và mật khẩu', 'warning');
    return;
  }

  try {
    const response = await request('/TaiKhoan/dang-nhap', {
      method: 'POST',
      body: JSON.stringify({ email, matKhau: password }),
    });
    const id = response.idTaiKhoan;
    const hoTen = response.tenTaiKhoan || response.hoTen || '';
    const loaiTaiKhoanId = response.loaiTaiKhoanId;
    if (!id) {
      throw new Error('Không nhận được idTaiKhoan');
    }
    setUserSession(id, hoTen);
    renderAlert(
      messageEl,
      `Đăng nhập thành công! ID lưu trong localStorage: #${id}. Chuyển hướng sau 1 giây...`
    );
    setTimeout(() => {
      // Nếu LoaiTaiKhoanId = 2 thì chuyển đến trang admin
      if (loaiTaiKhoanId === 2) {
        window.location.href = 'adminDashboard.html';
      } else {
        window.location.href = 'index.html';
      }
    }, 1000);
  } catch (error) {
    renderAlert(messageEl, error.message, 'danger');
  }
};

form?.addEventListener('submit', handleLogin);

