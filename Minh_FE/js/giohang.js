import { request, buildQuery, renderAlert } from './api.js';
import { getUserId, requireUserId } from './userState.js';

const selectors = {
  addForm: document.getElementById('giohang-add-form'),
  viewForm: document.getElementById('giohang-view-form'),
  tongTienBtn: document.getElementById('giohangTongTienBtn'),
  tongTienResult: document.getElementById('giohangTongTien'),
  tableBody: document.getElementById('giohang-table-body'),
  heroUser: document.getElementById('giohangHeroUser'),
  currentUser: document.getElementById('giohangCurrentUser'),
  messageBox: document.getElementById('giohang-message'),
  summaryItems: document.getElementById('giohangSummaryItems'),
  summarySubtotal: document.getElementById('giohangSummarySubtotal'),
  summaryShip: document.getElementById('giohangSummaryShip'),
  summaryShipRow: document.getElementById('giohangSummaryShipRow'),
  summaryTotal: document.getElementById('giohangSummaryTotal'),
  checkoutBtn: document.getElementById('giohangCheckoutBtn'),
};

let currentCart = null;

const refreshUserLabel = () => {
  const id = getUserId();
  const text = id ? `#${id}` : 'Chưa đăng nhập';
  if (selectors.heroUser) {
    selectors.heroUser.textContent = text;
  }
  if (selectors.currentUser) {
    selectors.currentUser.textContent = text;
  }
};

const showMessage = (message, type = 'info') => {
  if (!selectors.messageBox) return;
  const alertClass = type === 'success' ? 'alert-success' : type === 'danger' ? 'alert-danger' : type === 'warning' ? 'alert-warning' : 'alert-info';
  selectors.messageBox.innerHTML = `
    <div class="alert ${alertClass} alert-dismissible fade show rounded-3 shadow-sm" role="alert">
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  // Auto dismiss after 5 seconds
  setTimeout(() => {
    const alert = selectors.messageBox.querySelector('.alert');
    if (alert) {
      const bsAlert = new bootstrap.Alert(alert);
      bsAlert.close();
    }
  }, 5000);
};

const renderCart = (cart) => {
  currentCart = cart;
  selectors.tableBody.innerHTML = '';
  if (!cart?.items?.length) {
    selectors.tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-5">
          <div class="d-flex flex-column align-items-center gap-3">
            <i class="bi bi-cart-x" style="font-size: 4rem; color: #dee2e6;"></i>
            <div>
              <h5 class="text-muted mb-1">Giỏ hàng của bạn đang trống</h5>
              <p class="text-muted small mb-0">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
            </div>
            <a href="./sanpham.html" class="btn btn-primary">
              <i class="bi bi-arrow-right-circle me-2"></i>Tiếp tục mua sắm
            </a>
          </div>
        </td>
      </tr>
    `;
    updateSummary([]);
    return;
  }

  selectors.tableBody.innerHTML = cart.items
    .map((item, idx) => {
      const donGia = item.gia ?? 0;
      const soLuongTon = item.soLuongTon ?? 0;
      const hinhAnh = item.hinhAnh || '';
      return `
        <tr class="cart-item-row">
          <td class="text-center fw-semibold text-muted">${idx + 1}</td>
          <td>
              <div class="d-flex align-items-center gap-3">
              ${hinhAnh ? `<img src="${hinhAnh}" alt="${item.tenSanPham}" class="cart-item-img" onerror="this.style.display='none'">` : '<div class="cart-item-img bg-light d-flex align-items-center justify-content-center"><i class="bi bi-image text-muted"></i></div>'}
              <div>
                <div class="fw-semibold mb-1">${item.tenSanPham}</div>
                <small class="text-muted">Mã SP: ${item.sanPhamId || item.SanPhamId || item.id || '-'}</small>
              </div>
            </div>
          </td>
          <td class="text-end">
            <span class="fw-bold text-primary">${donGia.toLocaleString('vi-VN')} đ</span>
          </td>
          <td>
            <div class="d-flex flex-column align-items-center gap-2">
              <div class="input-group input-group-sm cart-qty-group" data-id="${item.id}">
                <button class="btn btn-outline-secondary cart-qty-minus" type="button" data-id="${item.id}">−</button>
                <input type="number" class="form-control cart-qty-input text-center" min="1" data-id="${item.id}" data-max="${soLuongTon}" value="${item.soLuong}">
                <button class="btn btn-outline-secondary cart-qty-plus" type="button" data-id="${item.id}">+</button>
              </div>
              <small class="text-muted">Tồn: <span class="fw-semibold">${soLuongTon}</span></small>
            </div>
          </td>
          <td class="text-end">
            <span class="fw-bold text-success fs-6">${(donGia * item.soLuong).toLocaleString('vi-VN')} đ</span>
          </td>
          <td>
            <div class="d-flex flex-column gap-2 align-items-center">
              <button class="btn btn-sm btn-primary btn-update-item w-100" data-id="${item.id}">
                <i class="bi bi-check-circle-fill me-1"></i>Cập nhật
              </button>
              <button class="btn btn-sm btn-outline-danger btn-remove-item w-100" data-id="${item.id}">
                <i class="bi bi-trash-fill me-1"></i>Xóa
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
  updateSummary(cart.items);
};

const loadCart = async () => {
  try {
    const taiKhoanId = requireUserId();
    const response = await request(`/GioHang${buildQuery({ taiKhoanId })}`);
    renderCart(response.data);
  } catch (error) {
    showMessage(error.message, 'danger');
  }
};

const addHandlers = () => {

  selectors.tableBody?.addEventListener('click', (e) => {
    const target = e.target;
    if (!target.dataset.id) return;
    const chiTietId = Number(target.dataset.id);
    if (!chiTietId) return;

    if (target.classList.contains('cart-qty-minus')) {
      adjustQuantityInput(chiTietId, -1);
    } else if (target.classList.contains('cart-qty-plus')) {
      adjustQuantityInput(chiTietId, 1);
    } else if (target.classList.contains('btn-update-item')) {
      updateCartItem(chiTietId);
    } else if (target.classList.contains('btn-remove-item')) {
      removeCartItem(chiTietId);
    }
  });

  selectors.tableBody?.addEventListener('input', (e) => {
    const input = e.target;
    if (!input.classList.contains('cart-qty-input')) return;
    const chiTietId = Number(input.dataset.id);
    const max = Number(input.dataset.max) || Number.POSITIVE_INFINITY;
    let value = Number(input.value || 1);
    if (value < 1) value = 1;
    if (value > max && max > 0) {
      value = max;
      showMessage(`Số lượng tối đa còn lại của sản phẩm này là ${max}`, 'warning');
    }
    input.value = value;
    updateLocalQuantity(chiTietId, value);
  });

};

const getQuantityInput = (chiTietId) =>
  selectors.tableBody?.querySelector(`.cart-qty-input[data-id="${chiTietId}"]`);

const adjustQuantityInput = (chiTietId, delta) => {
  const input = getQuantityInput(chiTietId);
  if (!input) return;
  const max = Number(input.dataset.max) || Number.POSITIVE_INFINITY;
  let value = Number(input.value || 1) + delta;
  if (value < 1) value = 1;
  if (value > max && max > 0) {
    value = max;
    showMessage(`Số lượng tối đa còn lại của sản phẩm này là ${max}`, 'warning');
  }
  input.value = value;
  updateLocalQuantity(chiTietId, value);
};

const updateCartItem = async (chiTietId) => {
  const input = getQuantityInput(chiTietId);
  if (!input) return;
  const soLuong = Number(input.value || 1);
  if (soLuong < 1) {
    showMessage('Số lượng phải lớn hơn 0', 'warning');
    return;
  }
  try {
    const taiKhoanId = requireUserId();
    await request(`/GioHang/${chiTietId}${buildQuery({ taiKhoanId })}`, {
      method: 'PUT',
      body: JSON.stringify({ soLuong }),
    });
    showMessage('Cập nhật số lượng thành công', 'success');
    await loadCart();
  } catch (error) {
    showMessage(error.message, 'danger');
  }
};

const removeCartItem = async (chiTietId) => {
  try {
    const taiKhoanId = requireUserId();
    await request(`/GioHang/${chiTietId}${buildQuery({ taiKhoanId })}`, { method: 'DELETE' });
    showMessage('Đã xóa sản phẩm khỏi giỏ hàng', 'warning');
    await loadCart();
  } catch (error) {
    showMessage(error.message, 'danger');
  }
};

const updateLocalQuantity = (chiTietId, soLuong) => {
  if (!currentCart?.items) return;
  const item = currentCart.items.find((it) => it.id === chiTietId);
  if (!item) return;
  item.soLuong = soLuong;
  updateSummary(currentCart.items);
};

const updateSummary = (items = []) => {
  const SHIPPING_FEE = 30000;
  const totalItems = items.reduce((sum, item) => sum + (item.soLuong ?? 0), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + ((item.gia ?? 0) * (item.soLuong ?? 0)),
    0
  );
  const hasItems = items.length > 0;
  const shipping = hasItems ? SHIPPING_FEE : 0;
  
  if (selectors.summaryItems) {
    selectors.summaryItems.textContent = totalItems;
  }
  if (selectors.summarySubtotal) {
    selectors.summarySubtotal.textContent = `${subtotal.toLocaleString('vi-VN')} đ`;
  }
  if (selectors.summaryShip) {
    selectors.summaryShip.textContent = shipping
      ? `${shipping.toLocaleString('vi-VN')} đ`
      : '0 đ';
  }
  if (selectors.summaryShipRow) {
    selectors.summaryShipRow.style.display = hasItems ? 'flex' : 'none';
  }
  if (selectors.summaryTotal) {
    selectors.summaryTotal.textContent = `${(subtotal + shipping).toLocaleString('vi-VN')} đ`;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  refreshUserLabel();
  addHandlers();
  selectors.checkoutBtn?.addEventListener('click', () => {
    const userId = getUserId();
    if (!userId) {
      showMessage('Vui lòng đăng nhập để tiếp tục thanh toán.', 'warning');
      return;
    }
    // Add fade out animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.4s ease-out';
    setTimeout(() => {
      window.location.href = './thanhToan.html';
    }, 400);
  });
  loadCart();
});

