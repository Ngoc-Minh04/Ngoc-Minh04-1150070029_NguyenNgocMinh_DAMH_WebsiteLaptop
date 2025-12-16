import { request, buildQuery, renderJson, renderAlert } from './api.js';
import { getUserId, requireUserId } from './userState.js';

const selectors = {
  createForm: document.getElementById('donhang-create-form'),
  historyForm: document.getElementById('donhang-history-form'),
  detailForm: document.getElementById('donhang-detail-form'),
  confirmForm: document.getElementById('donhang-confirm-form'),
  results: document.getElementById('donhang-results'),
  pagination: document.getElementById('donhang-pagination'),
};

const notify = (message, type = 'success') => {
  if (!selectors.results || !message) return;
  selectors.results.insertAdjacentHTML(
    'afterbegin',
    `<div class="alert alert-${type} py-2 px-3 mb-3" role="alert">${message}</div>`
  );
};

const renderItems = (items = []) => {
  if (!items.length) {
    return '<p class="text-muted small mb-0">Chưa có chi tiết sản phẩm.</p>';
  }
  return `
    <ul class="list-group list-group-flush">
      ${items
        .map(
          (item) => `
        <li class="list-group-item d-flex justify-content-between align-items-start">
          <div>
            <div class="fw-semibold">${item.tenSanPham || 'Sản phẩm'} (x${item.soLuong ?? 0})</div>
            <small class="text-muted">Mã SP: ${item.sanPhamId ?? '-'}</small>
          </div>
          <span class="fw-semibold">${(item.donGia ?? 0).toLocaleString('vi-VN')} đ</span>
        </li>`
        )
        .join('')}
    </ul>
  `;
};

const renderOrders = (data) => {
  if (!selectors.results) return;
  const orders = Array.isArray(data) ? data : data ? [data] : [];
  if (!orders.length) {
    selectors.results.innerHTML =
      '<div class="alert alert-info py-2 px-3 mb-0">Chưa có đơn hàng nào.</div>';
    return;
  }
  selectors.results.innerHTML = orders
    .map((order) => {
      const dateStr = order.ngayDat
        ? new Date(order.ngayDat).toLocaleString('vi-VN')
        : 'Chưa xác định';
      return `
        <div class="card order-card mb-3" style="cursor: pointer;" onclick="window.location.href='./chitietdonhang.html?id=${order.id}'">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div>
                <h5 class="card-title mb-1">Đơn #${order.id ?? '-'}</h5>
                <small class="text-muted">Ngày đặt: ${dateStr}</small>
              </div>
              <span class="badge bg-primary-subtle text-primary">${order.trangThai ?? 'Không rõ'}</span>
            </div>
            <div class="row g-3 mb-3">
              <div class="col-md-4">
                <div class="small text-muted">Tên người nhận</div>
                <div class="fw-semibold">${order.tenNguoiNhan ?? '-'}</div>
              </div>
              <div class="col-md-4">
                <div class="small text-muted">SĐT</div>
                <div class="fw-semibold">${order.sdtnguoiNhan ?? '-'}</div>
              </div>
              <div class="col-md-4">
                <div class="small text-muted">Tổng tiền</div>
                <div class="fw-semibold text-primary">${(order.tongTien ?? 0).toLocaleString('vi-VN')} đ</div>
              </div>
            </div>
            <div class="mb-3">
              <div class="small text-muted">Địa chỉ giao hàng</div>
              <div>${order.diaChiGiaoHang ?? '-'}</div>
            </div>
            <div>
              <div class="small text-muted mb-2">Sản phẩm</div>
              ${renderItems(order.chiTiet || order.dsSanPham)}
            </div>
            <div class="mt-3 pt-3 border-top">
              <a href="./chitietdonhang.html?id=${order.id}" class="btn btn-sm btn-outline-primary">
                <i class="bi bi-eye me-1"></i>Xem chi tiết
              </a>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
};

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;

const renderPagination = (pagination) => {
  if (!pagination || !selectors.pagination) return;
  
  currentPage = pagination.page || 1;
  pageSize = pagination.pageSize || 10;
  totalPages = pagination.totalPages || 1;
  
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }
  
  let paginationHTML = '<nav aria-label="Phân trang đơn hàng"><ul class="pagination justify-content-center">';
  
  // Nút Previous
  paginationHTML += `
    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
      <a class="page-link" href="#" data-page="${currentPage - 1}">Trước</a>
    </li>
  `;
  
  // Các số trang
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);
  
  if (startPage > 1) {
    paginationHTML += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
    if (startPage > 2) {
      paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
    }
  }
  
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
      <li class="page-item ${i === currentPage ? 'active' : ''}">
        <a class="page-link" href="#" data-page="${i}">${i}</a>
      </li>
    `;
  }
  
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
    }
    paginationHTML += `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`;
  }
  
  // Nút Next
  paginationHTML += `
    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
      <a class="page-link" href="#" data-page="${currentPage + 1}">Sau</a>
    </li>
  `;
  
  paginationHTML += '</ul></nav>';
  
  selectors.pagination.innerHTML = paginationHTML;
  
  // Thêm event listeners cho các nút phân trang
  selectors.pagination.querySelectorAll('.page-link[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = parseInt(link.getAttribute('data-page'));
      if (page >= 1 && page <= totalPages && page !== currentPage) {
        currentPage = page;
        const taiKhoanId = requireUserId();
        loadHistory(taiKhoanId);
      }
    });
  });
};

const loadHistory = async (taiKhoanId) => {
  try {
    // Scroll to top khi chuyển trang
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    const response = await request(`/DonHang/lich-su${buildQuery({ taiKhoanId, page: currentPage, pageSize })}`);
    
    // Render đơn hàng
    renderOrders(response.data);
    
    // Render phân trang
    if (response.pagination) {
      renderPagination(response.pagination);
    } else {
      // Nếu không có pagination, ẩn pagination
      if (selectors.pagination) {
        selectors.pagination.innerHTML = '';
      }
    }
  } catch (error) {
    renderAlert(selectors.results, error.message, 'danger');
    // Ẩn pagination nếu có lỗi
    if (selectors.pagination) {
      selectors.pagination.innerHTML = '';
    }
  }
};

const initDonHangModule = () => {
  selectors.createForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taiKhoanId =
      Number(document.getElementById('donhangTaiKhoanId')?.value) || getUserId();
    if (!taiKhoanId) return;
    const payload = {
      tenNguoiNhan: document.getElementById('donhangTenNguoiNhan')?.value || '',
      diaChiGiaoHang: document.getElementById('donhangDiaChi')?.value || '',
      sdtnguoiNhan: document.getElementById('donhangSdt')?.value || '',
      phiVanChuyen: document.getElementById('donhangPhiVanChuyen')?.value || null,
    };
    try {
      const response = await request(`/DonHang/tao-don-hang${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      notify('Tạo đơn hàng thành công');
      selectors.historyForm?.dispatchEvent(new Event('submit'));
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.historyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('donhangHistoryTaiKhoanId');
    const taiKhoanId = Number(input?.value) || getUserId();
    if (!taiKhoanId) {
      renderAlert(selectors.results, 'Vui lòng nhập ID tài khoản hoặc đăng nhập', 'warning');
      return;
    }
    if (input) {
      input.value = taiKhoanId;
    }
    // Reset về trang 1 khi submit form
    currentPage = 1;
    await loadHistory(taiKhoanId);
  });

  selectors.detailForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const donHangId = Number(document.getElementById('donhangDetailId')?.value);
    const taiKhoanId =
      Number(document.getElementById('donhangDetailTaiKhoanId')?.value) || getUserId();
    if (!donHangId || !taiKhoanId) return;
    try {
      const response = await request(`/DonHang/${donHangId}${buildQuery({ taiKhoanId })}`);
      renderOrders(response.data);
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });

  selectors.confirmForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const donHangId = Number(document.getElementById('donhangConfirmId')?.value);
    const taiKhoanId =
      Number(document.getElementById('donhangConfirmTaiKhoanId')?.value) || getUserId();
    if (!donHangId || !taiKhoanId) return;
    try {
      await request(`/DonHang/${donHangId}/xac-nhan${buildQuery({ taiKhoanId })}`, {
        method: 'PUT',
      });
      notify('Đã xác nhận đơn hàng');
      selectors.historyForm?.dispatchEvent(new Event('submit'));
    } catch (error) {
      renderAlert(selectors.results, error.message, 'danger');
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initDonHangModule();
  const currentId = getUserId();
  if (currentId) {
    const historyInput = document.getElementById('donhangHistoryTaiKhoanId');
    if (historyInput) {
      historyInput.value = currentId;
    }
    loadHistory(currentId);
  }
});

