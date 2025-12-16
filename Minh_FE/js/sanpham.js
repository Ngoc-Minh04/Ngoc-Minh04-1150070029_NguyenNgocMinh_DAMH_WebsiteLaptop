import { request, buildQuery, renderAlert, showToast } from './api.js';
import { getUserId, requireUserId } from './userState.js';

const selectors = {
  danhMucSelect: document.getElementById('filterDanhMuc'),
  btnRefreshDanhMuc: document.getElementById('btn-refresh-danhmuc'),
  filterForm: document.getElementById('sanpham-filter-form'),
  navSearchForm: document.getElementById('nav-search-form'),
  results: document.getElementById('sanpham-results'),
  meta: document.getElementById('sanpham-meta'),
  paginationPrev: document.getElementById('paginationPrev'),
  paginationNext: document.getElementById('paginationNext'),
  paginationInfo: document.getElementById('paginationInfo'),
};

let currentPage = 1;
let totalPages = 1;
const PAGE_SIZE = 10;
let paginationTriggered = false;
let isSearchMode = false;

const createProductCard = (sp) => {
  const images = sp.hinhAnhs?.length
    ? `<img src="${sp.hinhAnhs[0]}" class="card-img-top object-fit-cover" alt="${sp.tenSanPham}" />`
    : '';
  const discountBadge = sp.khuyenMai && sp.khuyenMai > 0
    ? `<div class="discount-badge">Giảm ${sp.khuyenMai}%</div>`
    : '';
  return `
    <div class="col-md-6 col-xxl-4">
      <div class="card h-100 product-card position-relative">
        ${discountBadge}
        ${images}
        <div class="card-body">
          <h6 class="card-title mb-1">${sp.tenSanPham}</h6>
          <p class="mb-1 text-muted small">
            ${sp.thuongHieu ? `<span class="badge bg-primary-subtle text-primary me-1">${sp.thuongHieu}</span>` : ''}
            Mã: ${sp.id} • Danh mục: ${sp.tenDanhMuc ?? 'N/A'}
          </p>
          <p class="fw-semibold text-primary mb-2">${(sp.gia ?? 0).toLocaleString('vi-VN')} đ</p>
          <p class="small mb-2">${sp.moTa ?? ''}</p>
          <div class="d-flex justify-content-between small text-muted">
            <span>Số lượng: ${sp.soLuong}</span>
            <span>Đánh giá: ${sp.diemTrungBinh?.toFixed?.(1) ?? '-'}</span>
          </div>
          <div class="d-flex gap-2 mt-3">
            <button class="btn btn-sm btn-outline-primary btn-add-cart flex-grow-1" data-id="${sp.id}">
              Thêm vào giỏ
            </button>
            <a class="btn btn-sm btn-outline-secondary flex-grow-1" href="./chitietsanpham.html?id=${sp.id}">
              Xem chi tiết
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
};

const renderProducts = (items = [], meta = null) => {
  selectors.results.innerHTML = items.length
    ? items.map(createProductCard).join('')
    : '<p class="text-muted mb-0">Không có sản phẩm</p>';

  if (meta) {
    totalPages = Math.max(1, Math.ceil((meta.total || 1) / meta.pageSize));
    currentPage = meta.page;
    selectors.meta.textContent = `Tổng sản phẩm: ${meta.total}`;
    if (selectors.paginationInfo) {
      selectors.paginationInfo.textContent = `Trang ${currentPage}/${totalPages}`;
    }
  } else {
    selectors.meta.textContent = '';
  }
};

const loadDanhMucs = async () => {
  try {
    const response = await request('/SanPham/danh-muc');
    const danhMucs = response.data ?? [];
    selectors.danhMucSelect.innerHTML =
      '<option value="">-- Tất cả --</option>' +
      danhMucs.map((dm) => `<option value="${dm.id}">${dm.tenDanhMuc}</option>`).join('');
    renderAlert(selectors.meta, 'Tải danh mục thành công', 'success');
  } catch (error) {
    renderAlert(selectors.meta, error.message, 'danger');
  }
};

/**
 * Lấy top 10 sản phẩm mới nhất
 * @returns {Promise<Array>} Danh sách 10 sản phẩm mới nhất
 */
export const getTop10SanPham = async () => {
  try {
    const response = await request('/SanPham/Top10');
    return response.data ?? [];
  } catch (error) {
    console.error('Lỗi khi lấy top 10 sản phẩm:', error);
    showToast(error.message || 'Không thể tải top 10 sản phẩm', 'danger');
    return [];
  }
};

const initEvents = () => {
  const pageUserEl = document.getElementById('pageUserId');
  if (pageUserEl) {
    const id = getUserId();
    pageUserEl.textContent = id ? `#${id}` : 'Chưa đăng nhập';
  }
  selectors.btnRefreshDanhMuc?.addEventListener('click', (e) => {
    e.preventDefault();
    loadDanhMucs();
  });

  selectors.filterForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSearchMode) return; // Không thực hiện lọc nếu đang ở chế độ tìm kiếm
    if (!paginationTriggered) {
      currentPage = 1;
    }
    isSearchMode = false; // Reset search mode khi lọc
    try {
      const payload = {
        danhMucId: selectors.danhMucSelect?.value ? Number(selectors.danhMucSelect.value) : null,
        giaMin: document.getElementById('filterGiaMin')?.value || null,
        giaMax: document.getElementById('filterGiaMax')?.value || null,
        conHang: true,
        page: currentPage,
        pageSize: PAGE_SIZE,
      };

      const response = await request('/SanPham/loc', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const meta = {
        total: response.total ?? 0,
        page: response.page ?? payload.page,
        pageSize: response.pageSize ?? payload.pageSize,
      };
      renderProducts(response.data, meta);
    } catch (error) {
      renderAlert(selectors.meta, error.message, 'danger');
    } finally {
      paginationTriggered = false;
    }
  });

  selectors.navSearchForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tenSanPham = document.getElementById('navSearchInput')?.value?.trim() || '';
    if (!tenSanPham) {
      showToast('Vui lòng nhập từ khóa cần tìm', 'warning');
      return;
    }
    try {
      isSearchMode = true; // Đánh dấu đang ở chế độ tìm kiếm
      currentPage = 1;
      const response = await request(`/SanPham/tim-kiem${buildQuery({ tenSanPham })}`);
      renderProducts(response.data || [], null);
      showToast(`Tìm thấy ${response.data?.length || 0} sản phẩm`, 'success');
    } catch (error) {
      isSearchMode = false;
      showToast(error.message, 'danger');
    }
  });

  selectors.results?.addEventListener('click', async (e) => {
    const button = e.target.closest('.btn-add-cart');
    if (!button) return;
    try {
      const taiKhoanId = requireUserId();
      await request(`/GioHang/them${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify({ sanPhamId: Number(button.dataset.id), soLuong: 1 }),
      });
      showToast('Đã thêm sản phẩm vào giỏ hàng thành công!', 'success');
    } catch (error) {
      if (error.message.includes('đăng nhập')) {
        showToast('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng', 'warning');
      } else {
        showToast(error.message, 'danger');
      }
    }
  });
  selectors.paginationPrev?.addEventListener('click', (e) => {
    e.preventDefault();
    if (isSearchMode) {
      showToast('Phân trang không khả dụng khi tìm kiếm', 'info');
      return;
    }
    if (currentPage > 1) {
      currentPage -= 1;
      paginationTriggered = true;
      selectors.filterForm?.dispatchEvent(new Event('submit'));
    }
  });

  selectors.paginationNext?.addEventListener('click', (e) => {
    e.preventDefault();
    if (isSearchMode) {
      showToast('Phân trang không khả dụng khi tìm kiếm', 'info');
      return;
    }
    if (currentPage < totalPages) {
      currentPage += 1;
      paginationTriggered = true;
      selectors.filterForm?.dispatchEvent(new Event('submit'));
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  
  // Xử lý tìm kiếm từ query string hoặc custom event
  const urlParams = new URLSearchParams(window.location.search);
  const searchTerm = urlParams.get('search');
  if (searchTerm) {
    const input = document.getElementById('navSearchInput');
    if (input) {
      input.value = searchTerm;
      isSearchMode = true;
      currentPage = 1;
      request(`/SanPham/tim-kiem${buildQuery({ tenSanPham: searchTerm })}`)
        .then((response) => {
          renderProducts(response.data || [], null);
          showToast(`Tìm thấy ${response.data?.length || 0} sản phẩm`, 'success');
        })
        .catch((error) => {
          isSearchMode = false;
          showToast(error.message, 'danger');
        });
    }
  } else {
    loadDanhMucs().finally(() => {
      selectors.filterForm?.dispatchEvent(new Event('submit'));
    });
  }
  
  // Lắng nghe custom event từ navSearch.js
  window.addEventListener('navSearch', (e) => {
    const searchTerm = e.detail.term;
    if (searchTerm) {
      isSearchMode = true;
      currentPage = 1;
      request(`/SanPham/tim-kiem${buildQuery({ tenSanPham: searchTerm })}`)
        .then((response) => {
          renderProducts(response.data || [], null);
          showToast(`Tìm thấy ${response.data?.length || 0} sản phẩm`, 'success');
        })
        .catch((error) => {
          isSearchMode = false;
          showToast(error.message, 'danger');
        });
    }
  });
});

