import { request, buildQuery, renderJson, renderAlert } from './api.js';

const selectors = {
  sendForm: document.getElementById('tinnhan-send-form'),
  historyForm: document.getElementById('tinnhan-history-form'),
  conversationForm: document.getElementById('tinnhan-conversation-form'),
  newForm: document.getElementById('tinnhan-new-form'),
  results: document.getElementById('tinnhan-results'),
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

const initTinNhanModule = () => {
  selectors.sendForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('tinnhanNguoiGuiId')?.value);
    if (!taiKhoanId) return;
    const payload = {
      nguoiNhanId: Number(document.getElementById('tinnhanNguoiNhanId')?.value),
      noiDung: document.getElementById('tinnhanNoiDung')?.value || '',
    };
    try {
      const response = await request(`/TinNhan${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      show(response, 'Đã gửi tin nhắn');
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.historyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('tinnhanHistoryTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    const nguoiNhanId = document.getElementById('tinnhanHistoryNguoiNhanId')?.value;
    try {
      const response = await request(
        `/TinNhan/lich-su${buildQuery({
          taiKhoanId,
          nguoiNhanId: nguoiNhanId || undefined,
        })}`
      );
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.conversationForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('tinnhanConversationTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    try {
      const response = await request(`/TinNhan/cuoc-tro-chuyen${buildQuery({ taiKhoanId })}`);
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.newForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId = Number(document.getElementById('tinnhanNewTaiKhoanId')?.value);
    if (!taiKhoanId) return;
    const thoiGianCuoiRaw = document.getElementById('tinnhanThoiGianCuoi')?.value;
    const thoiGianCuoi = thoiGianCuoiRaw ? new Date(thoiGianCuoiRaw).toISOString() : undefined;
    try {
      const response = await request(
        `/TinNhan/tin-nhan-moi${buildQuery({ taiKhoanId, thoiGianCuoi })}`
      );
      renderJson(selectors.results, response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });
};

document.addEventListener('DOMContentLoaded', initTinNhanModule);

