import { request, renderAlert, showToast } from './api.js';
import { getUserId } from './userState.js';
import { getTop10SanPham } from './sanpham.js';

const productsContainer = document.getElementById('home-products');
const messageEl = document.getElementById('home-products-message');
const heroUserId = document.getElementById('heroUserId');

const createCard = (product) => {
  const firstImg = product.hinhAnhs?.[0] || 'https://placehold.co/400x250?text=No+Image';
  const discountBadge = product.khuyenMai && product.khuyenMai > 0
    ? `<div class="discount-badge luxury-badge-item">Giảm ${product.khuyenMai}%</div>`
    : '';
  const rating = product.diemTrungBinh 
    ? `<div class="d-flex align-items-center gap-1 mb-2">
        <i class="bi bi-star-fill text-warning"></i>
        <small class="text-muted">${product.diemTrungBinh.toFixed(1)}</small>
        <small class="text-muted">(${product.soLuongDanhGia || 0} đánh giá)</small>
      </div>`
    : '';
  return `
    <div class="col-md-6 col-xl-3 luxury-product-col">
      <div class="card h-100 shadow-sm product-card position-relative luxury-product-card">
        ${discountBadge}
        <div class="luxury-product-image-wrapper">
          <img src="${firstImg}" class="card-img-top luxury-product-image" alt="${product.tenSanPham}" />
          <div class="luxury-product-overlay">
            <a href="./chitietsanpham.html?id=${product.id}" class="btn btn-luxury-primary btn-sm">
              <i class="bi bi-eye me-1"></i>Xem chi tiết
            </a>
          </div>
        </div>
        <div class="card-body d-flex flex-column">
          <h6 class="card-title mb-2 luxury-product-title">${product.tenSanPham}</h6>
          <p class="text-muted small mb-2">
            ${product.thuongHieu ? `<span class="badge bg-primary-subtle text-primary me-1">${product.thuongHieu}</span>` : ''}
            <span class="text-premium-muted">${product.tenDanhMuc || 'Chưa phân loại'}</span>
          </p>
          ${rating}
          <p class="fw-bold text-primary mb-3 luxury-product-price" style="font-size: 1.2rem;">${(product.gia ?? 0).toLocaleString('vi-VN')} đ</p>
          <div class="d-flex gap-2 mt-auto">
            <button class="btn btn-sm btn-luxury-primary btn-home-add flex-grow-1" data-id="${product.id}">
              <i class="bi bi-cart-plus me-1"></i>Thêm giỏ
            </button>
            <a class="btn btn-sm btn-luxury-outline" href="./chitietsanpham.html?id=${product.id}">
              <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
};

const loadFeaturedProducts = async () => {
  try {
    const data = await getTop10SanPham();
    productsContainer.innerHTML = data.length
      ? data.map(createCard).join('')
      : '<div class="col-12"><div class="text-center text-premium-muted py-5">Hiện chưa có sản phẩm nổi bật.</div></div>';
    messageEl.textContent = '';
  } catch (error) {
    renderAlert(messageEl, error.message, 'danger');
    productsContainer.innerHTML = '<div class="col-12"><div class="text-center text-danger py-5">Không thể tải sản phẩm.</div></div>';
  }
};

const updateHeroUser = () => {
  if (heroUserId) {
    const userId = getUserId();
    if (userId) {
      heroUserId.textContent = `Xin chào, người dùng #${userId}`;
      heroUserId.style.color = 'white';
    } else {
      heroUserId.textContent = 'Đăng nhập để trải nghiệm tốt hơn';
      heroUserId.style.color = 'rgba(255,255,255,0.8)';
    }
  }
};

const addToCart = async (sanPhamId) => {
  const id = getUserId();
  if (!id) {
    showToast('Vui lòng đăng nhập trước khi thêm giỏ hàng', 'warning');
    return;
  }
  try {
    await request(`/GioHang/them?taiKhoanId=${id}`, {
      method: 'POST',
      body: JSON.stringify({ sanPhamId, soLuong: 1 }),
    });
    showToast('Đã thêm vào giỏ hàng thành công!', 'success');
  } catch (error) {
    showToast(error.message, 'danger');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  updateHeroUser();
  if (productsContainer) {
    loadFeaturedProducts();
    productsContainer.addEventListener('click', (e) => {
      const button = e.target.closest('.btn-home-add');
      if (button) {
        addToCart(Number(button.dataset.id));
      }
    });
  }
  
  // Update hero user when login state changes
  window.addEventListener('userStateChanged', updateHeroUser);
});

