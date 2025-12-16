import { request, buildQuery, renderJson, renderAlert } from './api.js';

const selectors = {
  registerForm: document.getElementById('taikhoan-register-form'),
  loginForm: document.getElementById('taikhoan-login-form'),
  updateForm: document.getElementById('taikhoan-update-form'),
  avatarForm: document.getElementById('taikhoan-avatar-form'),
  passwordForm: document.getElementById('taikhoan-password-form'),
  infoForm: document.getElementById('taikhoan-info-form'),
  historyForm: document.getElementById('taikhoan-history-form'),
  results: document.getElementById('taikhoan-results'),
  loginResult: document.getElementById('loginResult'),
};

const show = (data, message, type = 'success') => {
  if (data) {
    renderJson(selectors.results, data);
  } else if (selectors.results) {
    selectors.results.innerHTML = '';
  }
  if (message && selectors.results) {
    selectors.results.insertAdjacentHTML(
      'afterbegin',
      `<div class="alert alert-${type} py-2 px-3" role="alert">${message}</div>`
    );
  }
};

const initTaiKhoanModule = () => {
  selectors.registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      hoTen: document.getElementById('registerHoTen')?.value || '',
      email: document.getElementById('registerEmail')?.value || '',
      matKhau: document.getElementById('registerMatKhau')?.value || '',
      soDienThoai: document.getElementById('registerSoDienThoai')?.value || '',
      diaChi: document.getElementById('registerDiaChi')?.value || '',
    };
    try {
      const response = await request('/TaiKhoan/dang-ky', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      show(response, 'Đăng ký thành công');
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      email: document.getElementById('loginEmail')?.value || '',
      matKhau: document.getElementById('loginMatKhau')?.value || '',
    };
    try {
      const response = await request('/TaiKhoan/dang-nhap', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      selectors.loginResult.textContent = `Đăng nhập thành công - idTaiKhoan: ${response.idTaiKhoan}`;
    } catch (error) {
      selectors.loginResult.textContent = error.message;
      selectors.loginResult.classList.add('text-danger');
    }
  });

  selectors.updateForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('updateTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    const payload = {
      hoTen: document.getElementById('updateHoTen')?.value || null,
      soDienThoai: document.getElementById('updateSoDienThoai')?.value || null,
      diaChi: document.getElementById('updateDiaChi')?.value || null,
      anhDaiDien: document.getElementById('updateAnhDaiDien')?.value || null,
    };
    try {
      const response = await request(`/TaiKhoan/cap-nhat${buildQuery({ taiKhoanId })}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      show(response, 'Cập nhật thông tin thành công');
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.avatarForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('avatarTaiKhoanId')?.value);
    const anhDaiDien = document.getElementById('avatarUrl')?.value;
    if (!taiKhoanId || !anhDaiDien) return;
    try {
      const response = await request(`/TaiKhoan/anh-dai-dien${buildQuery({ taiKhoanId })}`, {
        method: 'PUT',
        body: JSON.stringify({ anhDaiDien }),
      });
      show(response, 'Đã cập nhật ảnh đại diện');
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.passwordForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('passwordTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    const payload = {
      matKhauCu: document.getElementById('passwordCu')?.value || '',
      matKhauMoi: document.getElementById('passwordMoi')?.value || '',
    };
    try {
      const response = await request(`/TaiKhoan/doi-mat-khau${buildQuery({ taiKhoanId })}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      show(response, 'Đổi mật khẩu thành công');
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.infoForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('infoTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    try {
      const response = await request(`/TaiKhoan/thong-tin${buildQuery({ taiKhoanId })}`);
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.historyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('infoHistoryTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    try {
      const response = await request(`/TaiKhoan/lich-su-mua-hang${buildQuery({ taiKhoanId })}`);
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });
};

document.addEventListener('DOMContentLoaded', initTaiKhoanModule);

