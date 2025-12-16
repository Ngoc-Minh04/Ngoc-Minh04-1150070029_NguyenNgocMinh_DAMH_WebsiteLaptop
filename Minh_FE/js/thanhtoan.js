import { request, buildQuery, renderAlert, showToast } from './api.js';
import { getUserId, requireUserId } from './userState.js';

const selectors = {
  userLabel: document.getElementById('paymentUser'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutName: document.getElementById('checkoutName'),
  checkoutPhone: document.getElementById('checkoutPhone'),
  checkoutAddress: document.getElementById('checkoutAddress'),
  checkoutShipping: document.getElementById('checkoutShipping'),
  checkoutMethod: document.getElementById('checkoutMethod'),
  checkoutGateway: document.getElementById('checkoutGateway'),
  checkoutMessage: document.getElementById('checkoutFormMessage'),
  cartBody: document.getElementById('checkoutCartBody'),
  cartMessage: document.getElementById('checkoutCartMessage'),
  subtotalEl: document.getElementById('checkoutSubtotal'),
  shipEl: document.getElementById('checkoutShipCost'),
  shipRow: document.getElementById('checkoutShipCostRow'),
  totalEl: document.getElementById('checkoutTotal'),
};

const SHIPPING_FEE_DEFAULT = 30000;

const formatMoney = (value) => `${(value ?? 0).toLocaleString('vi-VN')} đ`;

const setUserLabel = () => {
  if (!selectors.userLabel) return;
  const id = getUserId();
  selectors.userLabel.textContent = id ? `#${id}` : 'Chưa đăng nhập';
};

const syncGateway = () => {
  if (!selectors.checkoutGateway || !selectors.checkoutMethod) return;
  selectors.checkoutGateway.value =
    selectors.checkoutMethod.value === 'VnPay' ? 'Vnpay' : 'Tiền mặt';
};

const renderCart = (items = []) => {
  const hasItems = items.length > 0;
  
  if (!hasItems) {
    selectors.cartBody.innerHTML =
      '<tr><td colspan="4" class="text-center text-muted py-4">Giỏ hàng của bạn đang trống.</td></tr>';
    selectors.cartMessage.textContent = 'Hãy thêm sản phẩm vào giỏ trước khi tạo đơn.';
    selectors.subtotalEl.textContent = formatMoney(0);
    selectors.shipEl.textContent = formatMoney(SHIPPING_FEE_DEFAULT);
    selectors.totalEl.textContent = formatMoney(0);
    if (selectors.shipRow) {
      selectors.shipRow.style.display = 'none';
    }
    return;
  }

  selectors.cartMessage.textContent = `Có ${items.length} sản phẩm trong đơn hàng.`;
  selectors.cartBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>
            <div class="fw-semibold">${item.tenSanPham}</div>
            <small class="text-muted">Mã: ${item.id}</small>
          </td>
          <td class="text-end">${formatMoney(item.gia)}</td>
          <td class="text-center">${item.soLuong}</td>
          <td class="text-end">${formatMoney((item.gia ?? 0) * (item.soLuong ?? 0))}</td>
        </tr>`
    )
    .join('');

  const subtotal = items.reduce((sum, i) => sum + (i.gia ?? 0) * (i.soLuong ?? 0), 0);
  const ship = Number(selectors.checkoutShipping?.value || SHIPPING_FEE_DEFAULT);
  selectors.subtotalEl.textContent = formatMoney(subtotal);
  selectors.shipEl.textContent = formatMoney(ship);
  selectors.totalEl.textContent = formatMoney(subtotal + ship);
  if (selectors.shipRow) {
    selectors.shipRow.style.display = 'block';
  }
};

const loadCart = async () => {
  try {
    const taiKhoanId = requireUserId();
    const response = await request(`/GioHang${buildQuery({ taiKhoanId })}`);
    // 与 giohang.js 保持一致：传递 response.data，然后提取 items
    const cartData = response?.data || response || {};
    const items = cartData?.items || [];
    renderCart(items);
  } catch (error) {
    selectors.cartBody.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-4">${error.message}</td></tr>`;
    selectors.cartMessage.textContent = '';
  }
};

const attachEvents = () => {
  selectors.checkoutMethod?.addEventListener('change', () => {
    syncGateway();
  });

  selectors.checkoutForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const taiKhoanId = requireUserId();
      const payload = {
        tenNguoiNhan: selectors.checkoutName?.value.trim(),
        diaChiGiaoHang: selectors.checkoutAddress?.value.trim(),
        sdtnguoiNhan: selectors.checkoutPhone?.value.trim(),
        phiVanChuyen: Number(selectors.checkoutShipping?.value || SHIPPING_FEE_DEFAULT),
        phuongThucThanhToan: selectors.checkoutMethod?.value || 'COD',
        congThanhToan: selectors.checkoutGateway?.value || null,
      };

      if (!payload.tenNguoiNhan || !payload.diaChiGiaoHang || !payload.sdtnguoiNhan) {
        showToast('Vui lòng nhập đầy đủ thông tin giao hàng', 'warning');
        return;
      }

      const response = await request(`/DonHang/tao-don-hang${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      
      // Kiểm tra nếu response có URL (thường là URL thanh toán VNPay)
      // Kiểm tra cả response.url và response.data.url
      const paymentUrl = response?.url || response?.data?.url;
      if (paymentUrl) {
        // Redirect ngay đến URL thanh toán
        window.location.href = paymentUrl;
        return;
      }
      
      // Nếu không có URL, hiển thị thông báo và redirect đến trang đơn hàng
      showToast(response.message ?? 'Đã tạo đơn hàng và thanh toán thành công!', 'success');
      await loadCart();
      
      // Redirect to orders page after 2 seconds
      setTimeout(() => {
        window.location.href = './donhang.html';
      }, 2000);
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  setUserLabel();
  syncGateway();
  attachEvents();
  loadCart();
});

