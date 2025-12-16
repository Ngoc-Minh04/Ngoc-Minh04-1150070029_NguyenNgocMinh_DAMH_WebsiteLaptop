import { request, buildQuery, renderAlert, showToast } from './api.js';
import { requireUserId } from './userState.js';

const dom = {
  message: document.getElementById('detail-message'),
  title: document.getElementById('product-title'),
  subtitle: document.getElementById('product-subtitle'),
  breadcrumb: document.getElementById('breadcrumb-title'),
  status: document.getElementById('product-status'),
  price: document.getElementById('product-price'),
  oldPrice: document.getElementById('product-old-price'),
  saving: document.getElementById('product-saving'),
  warranty: document.getElementById('product-warranty'),
  sku: document.getElementById('product-sku'),
  description: document.getElementById('product-description'),
  mainImage: document.getElementById('product-main-image'),
  thumbs: document.getElementById('product-thumbs'),
  promos: document.getElementById('product-promos'),
  specs: document.getElementById('product-specs'),
  weight: document.getElementById('product-weight'),
  size: document.getElementById('product-size'),
  color: document.getElementById('product-color'),
  reviews: document.getElementById('product-reviews'),
  reviewCount: document.getElementById('product-review-count'),
  addCartBtn: document.getElementById('product-add-cart'),
  searchForm: document.getElementById('detail-search-form'),
  idInput: document.getElementById('detailProductId'),
};

let currentProduct = null;

const formatPrice = (value) =>
  typeof value === 'number' ? `${value.toLocaleString('vi-VN')} đ` : '--';

const renderStatuses = (data, thuongHieu = null) => {
  if (!dom.status) return;
  const badges = [];
  if (thuongHieu) {
    badges.push(`<span class="badge bg-primary-subtle text-primary fw-semibold">${thuongHieu}</span>`);
  }
  badges.push('<span class="badge bg-primary-subtle text-primary">New 100%</span>');
  badges.push(
    data.soLuong > 0
      ? '<span class="badge bg-success-subtle text-success">Sẵn hàng</span>'
      : '<span class="badge bg-secondary">Tạm hết</span>'
  );
  dom.status.innerHTML = badges.join('');
};

const setMainImage = (src) => {
  dom.mainImage.src = src || 'https://placehold.co/600x400?text=No+Image';
};

const renderImages = (images = []) => {
  if (!dom.thumbs) return;
  if (!images.length) {
    dom.thumbs.innerHTML = '<div class="col-12 text-muted small">Chưa có hình ảnh.</div>';
    setMainImage();
    return;
  }
  setMainImage(images[0]);
  dom.thumbs.innerHTML = images
    .map(
      (src, idx) => `
        <div class="col-3">
          <img src="${src}" alt="thumb" class="${idx === 0 ? 'active' : ''}" data-src="${src}" />
        </div>`
    )
    .join('');
  dom.thumbs.querySelectorAll('img').forEach((img) => {
    img.addEventListener('click', () => {
      dom.thumbs.querySelectorAll('img').forEach((i) => i.classList.remove('active'));
      img.classList.add('active');
      setMainImage(img.dataset.src);
    });
  });
};

const renderPromos = () => {
  if (!dom.promos) return;
  dom.promos.innerHTML = `
    <li>Windows bản quyền trọn đời</li>
    <li>Chuột không dây + bàn di cao cấp</li>
    <li>Gói vệ sinh, bảo dưỡng miễn phí</li>
    <li>Voucher giảm giá cho lần mua tiếp theo</li>
  `;
};

const renderStarRating = (diem) => {
  const fullStars = Math.floor(diem || 0);
  const hasHalfStar = (diem || 0) % 1 >= 0.5;
  let stars = '';
  for (let i = 0; i < fullStars; i++) {
    stars += '<i class="bi bi-star-fill text-warning"></i>';
  }
  if (hasHalfStar) {
    stars += '<i class="bi bi-star-half text-warning"></i>';
  }
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  for (let i = 0; i < emptyStars; i++) {
    stars += '<i class="bi bi-star text-warning"></i>';
  }
  return stars;
};

const renderReviews = (reviews = []) => {
  if (!dom.reviews) return;
  dom.reviewCount.textContent = reviews.length;
  if (!reviews.length) {
    dom.reviews.innerHTML = '<p class="text-muted mb-0">Chưa có đánh giá.</p>';
    return;
  }
  dom.reviews.innerHTML = `
    <div class="list-group">
      ${reviews
        .map(
          (rv) => `
        <div class="list-group-item">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <strong>${rv.hoTen ?? 'Người dùng ẩn danh'}</strong>
              <div class="mt-1">${renderStarRating(rv.diem)}</div>
            </div>
            <small class="text-muted">${
              rv.ngayDanhGia ? new Date(rv.ngayDanhGia).toLocaleDateString('vi-VN') : ''
            }</small>
          </div>
          <p class="mb-0">${rv.noiDung || 'Không có nội dung đánh giá.'}</p>
        </div>`
        )
        .join('')}
    </div>
  `;
};

const renderSpecs = (spec = {}) => {
  if (!dom.specs) return;
  dom.specs.innerHTML = `
    <dl class="row mb-0">
      <dt class="col-sm-4">CPU</dt>
      <dd class="col-sm-8">${spec.cpu ?? 'Đang cập nhật'}</dd>
      <dt class="col-sm-4">GPU / VGA</dt>
      <dd class="col-sm-8">${spec.vga ?? 'Đang cập nhật'}</dd>
      <dt class="col-sm-4">RAM</dt>
      <dd class="col-sm-8">${spec.ram ?? 'Đang cập nhật'}</dd>
      <dt class="col-sm-4">Ổ cứng</dt>
      <dd class="col-sm-8">${spec.rom ?? 'Đang cập nhật'}</dd>
    </dl>
  `;
};

const fillDetail = (data) => {
  dom.title.textContent = data.tenSanPham ?? 'Sản phẩm';
  dom.subtitle.textContent = data.tenDanhMuc ?? '';
  dom.breadcrumb.textContent = data.tenSanPham ?? 'Chi tiết';
  dom.sku.textContent = `SP${data.id ?? '-'}`;
  dom.price.textContent = formatPrice(data.gia);
  const oldPrice = data.gia ? data.gia + 4200000 : null;
  dom.oldPrice.textContent = oldPrice ? formatPrice(oldPrice) : '';
  dom.saving.textContent = oldPrice ? `Tiết kiệm ${formatPrice(oldPrice - data.gia)}` : '';
  dom.description.textContent = data.moTa ?? 'Đang cập nhật mô tả.';
  dom.weight.textContent = data.trongLuong ?? '1.2 - 1.4 kg (ước tính)';
  dom.size.textContent = data.kichThuoc ?? '310 x 220 x 17 mm (ước tính)';
  dom.color.textContent = data.mauSac ?? 'Xám/Đen';
  renderStatuses(data, data.thuongHieu);
  renderImages(data.hinhAnhs || []);
  renderPromos();
  renderSpecs(data.thongSo || {});
  renderReviews(data.danhGia || []);
  
  // Load reviews separately from API
  if (data.id) {
    loadReviews(data.id);
  }
};

const loadReviews = async (sanPhamId) => {
  if (!sanPhamId) return;
  try {
    const response = await request(`/DanhGia/san-pham/${sanPhamId}?page=1&pageSize=10`);
    renderReviews(response.data || []);
  } catch (error) {
    console.error('Error loading reviews:', error);
  }
};

const loadDetail = async (id) => {
  if (!id) {
    renderAlert(dom.message, 'Vui lòng nhập ID sản phẩm', 'warning');
    return;
  }
  try {
    const response = await request(`/SanPham/${id}`);
    const data = response.data;
    if (!data) throw new Error('Không tìm thấy sản phẩm');
    currentProduct = data;
    fillDetail(data);
    dom.message.innerHTML = '';
  } catch (error) {
    currentProduct = null;
    renderAlert(dom.message, error.message, 'danger');
  }
};

const getIdFromQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  return id ? Number(id) : null;
};

const initAddToCart = () => {
  dom.addCartBtn?.addEventListener('click', async () => {
    if (!currentProduct) {
      showToast('Vui lòng chọn sản phẩm trước', 'warning');
      return;
    }
    try {
      const taiKhoanId = requireUserId();
      await request(`/GioHang/them${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify({ sanPhamId: currentProduct.id, soLuong: 1 }),
      });
      showToast(`Đã thêm "${currentProduct.tenSanPham || 'sản phẩm'}" vào giỏ hàng`, 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
};


document.addEventListener('DOMContentLoaded', () => {
  const queryId = getIdFromQuery();
  if (queryId) {
    if (dom.idInput) dom.idInput.value = queryId;
    loadDetail(queryId);
  }
  dom.searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = Number(dom.idInput?.value);
    if (id) {
      loadDetail(id);
    }
  });
  initAddToCart();
});

