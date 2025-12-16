import { request, buildQuery, renderJson, renderAlert } from './api.js';

const selectors = {
  createForm: document.getElementById('danhgia-create-form'),
  updateForm: document.getElementById('danhgia-update-form'),
  deleteBtn: document.getElementById('danhgiaDeleteBtn'),
  historyForm: document.getElementById('danhgia-history-form'),
  productForm: document.getElementById('danhgia-product-form'),
  results: document.getElementById('danhgia-results'),
};

const showResult = (data, message, type = 'success') => {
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

const initDanhGiaModule = () => {
  selectors.createForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('danhgiaTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    const payload = {
      sanPhamId: Number(document.getElementById('danhgiaSanPhamId')?.value),
      diem: Number(document.getElementById('danhgiaDiem')?.value || 5),
      noiDung: document.getElementById('danhgiaNoiDung')?.value || '',
    };
    try {
      const response = await request(`/DanhGia${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showResult(response, 'Gửi đánh giá thành công');
      selectors.historyForm?.dispatchEvent(new Event('submit'));
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.updateForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const danhGiaId = Number(document.getElementById('danhgiaId')?.value);
    const taiKhoanId = Number(document.getElementById('danhgiaUpdateTaiKhoanId')?.value);
    if (!danhGiaId || !taiKhoanId) return;
    const payload = {
      noiDung: document.getElementById('danhgiaUpdateNoiDung')?.value || '',
      diem: Number(document.getElementById('danhgiaUpdateDiem')?.value || 5),
    };
    try {
      const response = await request(`/DanhGia/${danhGiaId}${buildQuery({ taiKhoanId })}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showResult(response, 'Cập nhật đánh giá thành công');
      selectors.historyForm?.dispatchEvent(new Event('submit'));
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.deleteBtn?.addEventListener('click', async () => {
    const danhGiaId = Number(document.getElementById('danhgiaId')?.value);
    const taiKhoanId = Number(document.getElementById('danhgiaUpdateTaiKhoanId')?.value);
    if (!danhGiaId || !taiKhoanId) return;
    try {
      const response = await request(`/DanhGia/${danhGiaId}${buildQuery({ taiKhoanId })}`, {
        method: 'DELETE',
      });
      showResult(response, 'Đã xóa đánh giá', 'warning');
      selectors.historyForm?.dispatchEvent(new Event('submit'));
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.historyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('danhgiaHistoryTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    try {
      const response = await request(`/DanhGia/lich-su${buildQuery({ taiKhoanId })}`);
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.productForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const sanPhamId = Number(document.getElementById('danhgiaProductId')?.value);
    const page = Number(document.getElementById('danhgiaProductPage')?.value || 1);
    const pageSize = Number(document.getElementById('danhgiaProductPageSize')?.value || 5);
    if (!sanPhamId) return;
    try {
      const response = await request(
        `/DanhGia/san-pham/${sanPhamId}${buildQuery({ page, pageSize })}`
      );
      renderJson(selectors.results, response);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });
};

document.addEventListener('DOMContentLoaded', initDanhGiaModule);

