import { request, buildQuery, renderAlert } from './api.js';
import { getUserId, requireUserId } from './userState.js';

let currentOrder = null;

const selectors = {
  loadingSpinner: document.getElementById('loading-spinner'),
  orderContent: document.getElementById('order-detail-content'),
  errorMessage: document.getElementById('error-message'),
  errorText: document.getElementById('error-text'),
  orderId: document.getElementById('order-id'),
  orderDate: document.getElementById('order-date'),
  orderStatus: document.getElementById('order-status'),
  receiverName: document.getElementById('receiver-name'),
  receiverPhone: document.getElementById('receiver-phone'),
  receiverAddress: document.getElementById('receiver-address'),
  itemsBody: document.getElementById('order-items-body'),
  summaryItems: document.getElementById('summary-items'),
  summarySubtotal: document.getElementById('summary-subtotal'),
  summaryTotal: document.getElementById('summary-total'),
  paymentList: document.getElementById('payment-list'),
  reviewForm: document.getElementById('review-form'),
  reviewProductId: document.getElementById('review-product-id'),
  reviewProductName: document.getElementById('review-product-name'),
  reviewContent: document.getElementById('review-content'),
  reviewMessage: document.getElementById('review-message'),
  reviewModal: document.getElementById('reviewModal'),
  reviewModalLabel: document.getElementById('reviewModalLabel'),
  reviewSubmitBtn: document.querySelector('button[form="review-form"]'),
};

let currentReviewId = null;

const formatDate = (dateString) => {
  if (!dateString) return 'Chưa xác định';
  const date = new Date(dateString);
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatMoney = (value) => {
  return `${(value ?? 0).toLocaleString('vi-VN')} đ`;
};

const showError = (message) => {
  selectors.loadingSpinner.style.display = 'none';
  selectors.orderContent.style.display = 'none';
  selectors.errorMessage.style.display = 'block';
  selectors.errorText.textContent = message;
};

const showContent = () => {
  selectors.loadingSpinner.style.display = 'none';
  selectors.errorMessage.style.display = 'none';
  selectors.orderContent.style.display = 'block';
};

const renderOrderItems = (items = []) => {
  if (!items.length) {
    selectors.itemsBody.innerHTML =
      '<tr><td colspan="6" class="text-center text-muted py-4">Không có sản phẩm trong đơn hàng</td></tr>';
    return;
  }

  selectors.itemsBody.innerHTML = items
    .map((item, idx) => {
      const thanhTien = (item.donGia ?? 0) * (item.soLuong ?? 0);
      return `
        <tr>
          <td class="text-center text-muted fw-semibold">${idx + 1}</td>
          <td>
            <div class="fw-semibold">${item.tenSanPham || 'Sản phẩm'}</div>
            <small class="text-muted">Mã SP: ${item.sanPhamId || '-'}</small>
          </td>
          <td class="text-center">
            <span class="badge bg-light text-dark">${item.soLuong ?? 0}</span>
          </td>
          <td class="text-end">
            <span class="fw-semibold">${formatMoney(item.donGia)}</span>
          </td>
          <td class="text-end">
            <span class="fw-bold text-success">${formatMoney(thanhTien)}</span>
          </td>
          <td class="text-center">
            <button class="btn btn-sm btn-outline-warning btn-review-product" data-product-id="${item.sanPhamId}" data-product-name="${item.tenSanPham || 'Sản phẩm'}">
              <i class="bi bi-star-fill me-1"></i>Đánh giá
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  // Attach event listeners to review buttons
  selectors.itemsBody.querySelectorAll('.btn-review-product').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.productId;
      const productName = btn.dataset.productName;
      openReviewModal(productId, productName);
    });
  });
};

const renderOrder = (order) => {
  if (!order) {
    showError('Không tìm thấy thông tin đơn hàng');
    return;
  }

  currentOrder = order;

  // Thông tin cơ bản
  selectors.orderId.textContent = `#${order.id ?? '-'}`;
  selectors.orderDate.textContent = formatDate(order.ngayDat);
  selectors.orderStatus.textContent = order.trangThai || 'Không xác định';

  // Thông tin người nhận
  selectors.receiverName.textContent = order.tenNguoiNhan || '-';
  selectors.receiverPhone.textContent = order.sdtnguoiNhan || '-';
  selectors.receiverAddress.textContent = order.diaChiGiaoHang || '-';

  // Danh sách sản phẩm
  const items = order.chiTiet || [];
  renderOrderItems(items);

  // Tóm tắt
  const totalItems = items.reduce((sum, item) => sum + (item.soLuong ?? 0), 0);
  const subtotal = items.reduce((sum, item) => sum + (item.donGia ?? 0) * (item.soLuong ?? 0), 0);
  const total = order.tongTien ?? subtotal;

  selectors.summaryItems.textContent = totalItems;
  selectors.summarySubtotal.textContent = formatMoney(subtotal);
  selectors.summaryTotal.textContent = formatMoney(total);

  // Phương thức thanh toán
  const payments = order.thanhToans || [];
  if (selectors.paymentList) {
    if (!payments.length) {
      selectors.paymentList.innerHTML = '<div class="list-group-item text-muted">Chưa có thông tin thanh toán</div>';
    } else {
      selectors.paymentList.innerHTML = payments
        .map((p) => {
          const statusBadge =
            p.trangThai === 'Đã thanh toán'
              ? '<span class="badge bg-success-subtle text-success">Đã thanh toán</span>'
              : '<span class="badge bg-warning-subtle text-warning">Chưa thanh toán</span>';
          return `
            <div class="list-group-item d-flex flex-column flex-sm-row justify-content-between gap-2">
              <div>
                <div class="fw-semibold">${p.phuongThuc || 'Không xác định'}</div>
                <div class="text-muted small">${p.congThanhToan || ''}</div>
                <div class="text-muted small">Mã GD: ${p.maGiaoDich || '-'}</div>
              </div>
              <div class="text-end">
                <div class="fw-bold">${formatMoney(p.soTien)}</div>
                <div class="small text-muted">${formatDate(p.ngayThanhToan) || ''}</div>
                ${statusBadge}
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  showContent();
};

const loadOrderDetail = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('id');

  if (!orderId) {
    showError('Không tìm thấy mã đơn hàng. Vui lòng quay lại trang danh sách đơn hàng.');
    return;
  }

  try {
    const taiKhoanId = requireUserId();
    const response = await request(`/DonHang/${orderId}${buildQuery({ taiKhoanId })}`);
    renderOrder(response.data);
  } catch (error) {
    showError(error.message || 'Không thể tải thông tin đơn hàng. Vui lòng thử lại sau.');
  }
};

const openReviewModal = (productId, productName) => {
  if (!productId) return;
  
  const taiKhoanId = getUserId();
  if (!taiKhoanId) {
    renderAlert(selectors.reviewMessage, 'Vui lòng đăng nhập để đánh giá sản phẩm', 'warning');
    return;
  }
  
  // Tạo đánh giá mới - API sẽ tự kiểm tra và báo lỗi nếu đã đánh giá
  currentReviewId = null;
  selectors.reviewProductId.value = productId;
  selectors.reviewProductName.textContent = productName;
  selectors.reviewForm.reset();
  selectors.reviewMessage.innerHTML = '';
  selectors.reviewModalLabel.innerHTML = '<i class="bi bi-star-fill text-warning me-2"></i>Đánh giá sản phẩm';
  if (selectors.reviewSubmitBtn) {
    selectors.reviewSubmitBtn.innerHTML = '<i class="bi bi-send-fill me-1"></i>Gửi đánh giá';
  }
  
  const modal = new bootstrap.Modal(selectors.reviewModal);
  modal.show();
};

const initReviewForm = () => {
  selectors.reviewForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId = Number(selectors.reviewProductId.value);
    if (!productId) {
      renderAlert(selectors.reviewMessage, 'Không tìm thấy sản phẩm', 'warning');
      return;
    }

    const rating = document.querySelector('input[name="rating"]:checked');
    if (!rating) {
      renderAlert(selectors.reviewMessage, 'Vui lòng chọn số sao đánh giá', 'warning');
      return;
    }

    const diem = Number(rating.value);
    const noiDung = selectors.reviewContent?.value.trim() || null;

    try {
      const taiKhoanId = requireUserId();
      
      // Create new review - API sẽ tự kiểm tra và báo lỗi nếu đã đánh giá
      await request(`/DanhGia${buildQuery({ taiKhoanId })}`, {
        method: 'POST',
        body: JSON.stringify({
          sanPhamId: productId,
          diem: diem,
          noiDung: noiDung,
        }),
      });
      renderAlert(selectors.reviewMessage, 'Gửi đánh giá thành công!', 'success');

      // Reset form
      selectors.reviewForm.reset();
      currentReviewId = null;
      
      // Close modal after 1.5 seconds
      setTimeout(() => {
        const modal = bootstrap.Modal.getInstance(selectors.reviewModal);
        if (modal) modal.hide();
        selectors.reviewMessage.innerHTML = '';
      }, 1500);
    } catch (error) {
      renderAlert(selectors.reviewMessage, error.message, 'danger');
    }
  });
};


document.addEventListener('DOMContentLoaded', () => {
  loadOrderDetail();
  initReviewForm();
});

