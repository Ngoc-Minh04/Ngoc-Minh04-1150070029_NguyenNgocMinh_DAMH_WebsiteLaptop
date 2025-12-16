import { request, renderAlert, showToast } from './api.js';

// Global state
let currentSection = 'thongke';
let currentPeriod = 'thang';
let charts = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initThongKe();
  initLogout();
  initTaiKhoanModal();
  initDanhMucModal();
  initDonHangModal();
  initSanPhamModal();
  // 默认加载统计页面
  loadThongKe();
});

// Navigation
function initNavigation() {
  document.querySelectorAll('.nav-item[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.getAttribute('data-section');
      switchSection(section);
    });
  });
}

function switchSection(section) {
  // Update active nav
  document.querySelectorAll('.nav-item[data-section]').forEach(link => {
    link.classList.remove('active');
  });
  document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

  // Update content
  document.querySelectorAll('.content-section').forEach(sec => {
    sec.classList.remove('active');
  });
  document.getElementById(`${section}-section`)?.classList.add('active');

  currentSection = section;

  // Load section data
  switch (section) {
    case 'thongke':
      loadThongKe();
      break;
    case 'taikhoan':
      loadTaiKhoan();
      break;
    case 'danhmuc':
      loadDanhMuc();
      break;
    case 'donhang':
      loadDonHang();
      break;
    case 'sanpham':
      loadSanPham();
      break;
  }
}

// Thống kê
function initThongKe() {
  // Period buttons
  document.querySelectorAll('.btn-period[data-period]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-period').forEach(b => {
        b.classList.remove('active', 'bg-gradient-to-r', 'from-[var(--aurora)]', 'to-purple-500', 'text-white');
        b.classList.add('glass-card', 'text-white/70');
      });
      btn.classList.remove('glass-card', 'text-white/70');
      btn.classList.add('active', 'bg-gradient-to-r', 'from-[var(--aurora)]', 'to-purple-500', 'text-white');
      currentPeriod = btn.getAttribute('data-period');
      loadThongKe();
    });
  });
}

async function loadThongKe() {
  try {
    // Load charts from API
    await Promise.all([
      loadChartSanPhamDatNhieu(),
      loadChartTaiKhoanMuaNhieu(),
      loadChartDoanhThu(),
      loadChartSanPhamDanhGiaCao()
    ]);
  } catch (error) {
    showToast('Lỗi khi tải thống kê: ' + error.message, 'danger');
  }
}

async function loadChartSanPhamDatNhieu() {
  try {
    // Fetch from API
    const res = await request(`/ThongKe/san-pham-dat-nhieu?period=${currentPeriod}&limit=10`);

    if (res.code === 200 && res.chart) {
      const ctx = document.getElementById('chartSanPhamDatNhieu');
      if (charts.sanPhamDatNhieu) {
        charts.sanPhamDatNhieu.destroy();
      }
      charts.sanPhamDatNhieu = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: res.chart.labels,
          datasets: res.chart.datasets.map(ds => ({
            ...ds,
            backgroundColor: 'rgba(102, 126, 234, 0.5)',
            borderColor: 'rgba(102, 126, 234, 1)',
            borderWidth: 2
          }))
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { 
              position: 'top',
              labels: {
                color: 'rgba(255, 255, 255, 0.9)',
                font: { size: 14 },
                padding: 10
              }
            },
            title: {
              display: false
            }
          },
          scales: {
            y: { 
              beginAtZero: true,
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            x: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                maxRotation: 45,
                minRotation: 45
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Error loading chart:', error);
    showToast('Lỗi khi tải biểu đồ sản phẩm: ' + error.message, 'danger');
  }
}

async function loadChartTaiKhoanMuaNhieu() {
  try {
    // Fetch from API
    const res = await request('/ThongKe/tai-khoan-mua-nhieu?limit=10');

    if (res.code === 200 && res.chart) {
      const ctx = document.getElementById('chartTaiKhoanMuaNhieu');
      if (charts.taiKhoanMuaNhieu) {
        charts.taiKhoanMuaNhieu.destroy();
      }
      charts.taiKhoanMuaNhieu = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: res.chart.labels,
          datasets: res.chart.datasets.map(ds => ({
            ...ds,
            backgroundColor: 'rgba(16, 185, 129, 0.5)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 2
          }))
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { 
              position: 'top',
              labels: {
                color: 'rgba(255, 255, 255, 0.9)',
                font: { size: 14 },
                padding: 10
              }
            }
          },
          scales: {
            y: { 
              beginAtZero: true,
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            x: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                maxRotation: 45,
                minRotation: 45
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Error loading chart:', error);
    showToast('Lỗi khi tải biểu đồ tài khoản: ' + error.message, 'danger');
  }
}

async function loadChartDoanhThu() {
  try {
    // Fetch from API
    const res = await request(`/ThongKe/doanh-thu?period=${currentPeriod}`);

    if (res.code === 200 && res.chart) {
      const ctx = document.getElementById('chartDoanhThu');
      if (charts.doanhThu) {
        charts.doanhThu.destroy();
      }
      charts.doanhThu = new Chart(ctx, {
        type: 'line',
        data: {
          labels: res.chart.labels,
          datasets: res.chart.datasets.map(ds => ({
            ...ds,
            backgroundColor: 'rgba(251, 191, 36, 0.2)',
            borderColor: 'rgba(251, 191, 36, 1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
          }))
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { 
              position: 'top',
              labels: {
                color: 'rgba(255, 255, 255, 0.9)',
                font: { size: 14 },
                padding: 10
              }
            },
            tooltip: {
              backgroundColor: 'rgba(30, 41, 59, 0.95)',
              titleColor: 'rgba(255, 255, 255, 0.9)',
              bodyColor: 'rgba(255, 255, 255, 0.9)',
              borderColor: 'rgba(102, 126, 234, 0.5)',
              borderWidth: 1,
              callbacks: {
                label: function(context) {
                  return context.dataset.label + ': ' + formatCurrency(context.parsed.y);
                }
              }
            }
          },
          scales: {
            y: { 
              beginAtZero: true,
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                callback: function(value) {
                  return (value / 1000000).toFixed(0) + 'M';
                }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            x: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                maxRotation: 45,
                minRotation: 45
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Error loading chart:', error);
    showToast('Lỗi khi tải biểu đồ doanh thu: ' + error.message, 'danger');
  }
}

async function loadChartSanPhamDanhGiaCao() {
  try {
    // Fetch from API
    const res = await request('/ThongKe/san-pham-danh-gia-cao?limit=10');

    if (res.code === 200 && res.chart) {
      const ctx = document.getElementById('chartSanPhamDanhGiaCao');
      if (charts.sanPhamDanhGiaCao) {
        charts.sanPhamDanhGiaCao.destroy();
      }
      charts.sanPhamDanhGiaCao = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: res.chart.labels,
          datasets: res.chart.datasets.map(ds => ({
            ...ds,
            backgroundColor: 'rgba(239, 68, 68, 0.5)',
            borderColor: 'rgba(239, 68, 68, 1)',
            borderWidth: 2
          }))
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { 
              position: 'top',
              labels: {
                color: 'rgba(255, 255, 255, 0.9)',
                font: { size: 14 },
                padding: 10
              }
            }
          },
          scales: {
            y: { 
              beginAtZero: true, 
              max: 5,
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                stepSize: 0.5
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            x: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.7)',
                font: { size: 12 },
                maxRotation: 45,
                minRotation: 45
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Error loading chart:', error);
    showToast('Lỗi khi tải biểu đồ đánh giá: ' + error.message, 'danger');
  }
}

// TaiKhoan Management
let taiKhoanPage = 1;
let taiKhoanPageSize = 10;
let taiKhoanSearch = '';

async function loadTaiKhoan() {
  try {
    const params = new URLSearchParams({
      page: taiKhoanPage,
      pageSize: taiKhoanPageSize
    });
    if (taiKhoanSearch) params.append('search', taiKhoanSearch);

    const res = await request(`/QuanLy/QuanLyTaiKhoan?${params}`);
    if (res.code === 200) {
      renderTaiKhoanTable(res.data);
      renderPagination('taikhoan', res.page, Math.ceil(res.total / res.pageSize), res.total);
    }
  } catch (error) {
    showToast('Lỗi khi tải danh sách tài khoản: ' + error.message, 'danger');
  }
}

function renderTaiKhoanTable(data) {
  const tbody = document.getElementById('taikhoan-table-body');
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-[1rem] text-white/60">Không có dữ liệu</td></tr>';
    return;
  }
  tbody.innerHTML = data
    .map(
      item => `
    <tr class="transition">
      <td class="px-4 py-4 text-[1rem] text-white">${item.id}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.hoTen || '-'}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.email}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.soDienThoai || '-'}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.diaChi || '-'}</td>
      <td class="px-4 py-4">
        <span class="badge-status ${item.trangThai ? 'badge-active' : 'badge-inactive'}">
          <span class="h-2 w-2 rounded-full ${item.trangThai ? 'bg-emerald-300' : 'bg-rose-300'}"></span>
          ${item.trangThai ? 'Hoạt động' : 'Khóa'}
        </span>
      </td>
      <td class="px-4 py-4">
        <div class="flex items-center gap-2">
          <button
            class="rounded-xl border border-white/10 bg-white/5 p-2 text-white transition hover:border-[var(--aurora)] hover:text-[var(--aurora)] hover:bg-white/10"
            onclick="editTaiKhoan(${item.id})"
          >
            <i class="bi bi-pencil text-[1.2rem]"></i>
          </button>
          <button
            class="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2 text-rose-200 transition hover:border-rose-300 hover:bg-rose-500/20"
            onclick="deleteTaiKhoan(${item.id})"
          >
            <i class="bi bi-trash text-[1.2rem]"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

// DanhMuc Management
let danhMucPage = 1;
let danhMucPageSize = 10;
let danhMucSearch = '';

async function loadDanhMuc() {
  try {
    const params = new URLSearchParams({
      page: danhMucPage,
      pageSize: danhMucPageSize
    });
    if (danhMucSearch) params.append('search', danhMucSearch);

    const res = await request(`/QuanLy/QuanLyDanhMuc?${params}`);
    if (res.code === 200) {
      renderDanhMucTable(res.data);
      renderPagination('danhmuc', res.page, Math.ceil(res.total / res.pageSize), res.total);
    }
  } catch (error) {
    showToast('Lỗi khi tải danh sách danh mục: ' + error.message, 'danger');
  }
}

function renderDanhMucTable(data) {
  const tbody = document.getElementById('danhmuc-table-body');
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-[1rem] text-white/60">Không có dữ liệu</td></tr>';
    return;
  }
  tbody.innerHTML = data
    .map(
      item => `
    <tr class="transition">
      <td class="px-4 py-4 text-[1rem] text-white">${item.id}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.tenDanhMuc}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.soLuongSanPham}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.soLuongTaiKhoan}</td>
      <td class="px-4 py-4">
        <div class="flex items-center gap-2">
          <button
            class="rounded-xl border border-white/10 bg-white/5 p-2 text-white transition hover:border-[var(--aurora)] hover:text-[var(--aurora)] hover:bg-white/10"
            onclick="editDanhMuc(${item.id})"
          >
            <i class="bi bi-pencil text-[1.2rem]"></i>
          </button>
          <button
            class="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2 text-rose-200 transition hover:border-rose-300 hover:bg-rose-500/20"
            onclick="deleteDanhMuc(${item.id})"
          >
            <i class="bi bi-trash text-[1.2rem]"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

// DonHang Management
let donHangPage = 1;
let donHangPageSize = 10;
let donHangSearch = '';
let donHangTrangThai = '';

async function loadDonHang() {
  try {
    const params = new URLSearchParams({
      page: donHangPage,
      pageSize: donHangPageSize
    });
    if (donHangSearch) params.append('search', donHangSearch);
    if (donHangTrangThai) params.append('trangThai', donHangTrangThai);

    const res = await request(`/QuanLy/QuanLyDonHang?${params}`);
    if (res.code === 200) {
      renderDonHangTable(res.data);
      renderPagination('donhang', res.page, Math.ceil(res.total / res.pageSize), res.total);
    }
  } catch (error) {
    showToast('Lỗi khi tải danh sách đơn hàng: ' + error.message, 'danger');
  }
}

function renderDonHangTable(data) {
  const tbody = document.getElementById('donhang-table-body');
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-[1rem] text-white/60">Không có dữ liệu</td></tr>';
    return;
  }
  tbody.innerHTML = data
    .map(
      item => `
    <tr class="transition">
      <td class="px-4 py-4 text-[1rem] text-white">${item.id}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${formatDate(item.ngayDat)}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.tenTaiKhoan || item.emailTaiKhoan || '-'}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${formatCurrency(item.tongTien || 0)}</td>
      <td class="px-4 py-4">
        <span class="badge-status badge-pending">
          <span class="h-2 w-2 rounded-full bg-sky-300"></span>
          ${item.trangThai || '-'}
        </span>
      </td>
      <td class="px-4 py-4">
        <div class="flex items-center gap-2">
          <button
            class="rounded-xl border border-white/10 bg-white/5 p-2 text-white transition hover:border-[var(--aurora)] hover:text-[var(--aurora)] hover:bg-white/10"
            onclick="viewDonHang(${item.id})"
          >
            <i class="bi bi-eye text-[1.2rem]"></i>
          </button>
          <button
            class="rounded-xl border border-white/10 bg-white/5 p-2 text-white transition hover:border-[var(--aurora)] hover:text-[var(--aurora)] hover:bg-white/10"
            onclick="editDonHang(${item.id})"
          >
            <i class="bi bi-pencil text-[1.2rem]"></i>
          </button>
          <button
            class="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2 text-rose-200 transition hover:border-rose-300 hover:bg-rose-500/20"
            onclick="deleteDonHang(${item.id})"
          >
            <i class="bi bi-trash text-[1.2rem]"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

// SanPham Management
let sanPhamPage = 1;
let sanPhamPageSize = 10;
let sanPhamSearch = '';
let sanPhamDanhMuc = '';
let sanPhamTrangThai = '';

async function loadSanPham() {
  try {
    const params = new URLSearchParams({
      page: sanPhamPage,
      pageSize: sanPhamPageSize
    });
    if (sanPhamSearch) params.append('search', sanPhamSearch);
    if (sanPhamDanhMuc) params.append('danhMucId', sanPhamDanhMuc);
    if (sanPhamTrangThai) params.append('trangThai', sanPhamTrangThai);

    const res = await request(`/QuanLy/QuanLySanPham?${params}`);
    if (res.code === 200) {
      renderSanPhamTable(res.data);
      renderPagination('sanpham', res.page, Math.ceil(res.total / res.pageSize), res.total);
      loadDanhMucForFilter();
    }
  } catch (error) {
    showToast('Lỗi khi tải danh sách sản phẩm: ' + error.message, 'danger');
  }
}

async function loadDanhMucForFilter() {
  try {
    const res = await request('/QuanLy/QuanLyDanhMuc?pageSize=100');
    if (res.code === 200 && res.data) {
      const select = document.getElementById('filterDanhMucSanPham');
      select.innerHTML = '<option value="">Tất cả danh mục</option>' +
        res.data.map(dm => `<option value="${dm.id}">${dm.tenDanhMuc}</option>`).join('');
    }
  } catch (error) {
    console.error('Error loading danh muc:', error);
  }
}

function renderSanPhamTable(data) {
  const tbody = document.getElementById('sanpham-table-body');
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-[1rem] text-white/60">Không có dữ liệu</td></tr>';
    return;
  }
  tbody.innerHTML = data
    .map(
      item => `
    <tr class="transition">
      <td class="px-4 py-4 text-[1rem] text-white">${item.id}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.tenSanPham}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.tenDanhMuc || '-'}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${formatCurrency(item.gia || 0)}</td>
      <td class="px-4 py-4 text-[1rem] text-white/90">${item.soLuong || 0}</td>
      <td class="px-4 py-4">
        <span class="badge-status ${item.trangThai ? 'badge-active' : 'badge-inactive'}">
          <span class="h-2 w-2 rounded-full ${item.trangThai ? 'bg-emerald-300' : 'bg-rose-300'}"></span>
          ${item.trangThai ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td class="px-4 py-4">
        <div class="flex items-center gap-2">
          <button
            class="rounded-xl border border-white/10 bg-white/5 p-2 text-white transition hover:border-[var(--aurora)] hover:text-[var(--aurora)] hover:bg-white/10"
            onclick="editSanPham(${item.id})"
          >
            <i class="bi bi-pencil text-[1.2rem]"></i>
          </button>
          <button
            class="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2 text-rose-200 transition hover:border-rose-300 hover:bg-rose-500/20"
            onclick="deleteSanPham(${item.id})"
          >
            <i class="bi bi-trash text-[1.2rem]"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

// Pagination
function renderPagination(prefix, currentPage, totalPages, total) {
  const pagination = document.getElementById(`${prefix}-pagination`);
  if (totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  const baseClass =
    'rounded-xl border border-white/10 px-4 py-2 text-[1rem] text-white/70 transition hover:border-[var(--aurora)] hover:text-white hover:bg-white/5';
  const activeClass = 'bg-gradient-to-r from-[var(--aurora)] to-purple-500 text-white border-transparent';

  let html = '';
  if (currentPage > 1) {
    html += `<button type="button" class="${baseClass}" onclick="changePage('${prefix}', ${currentPage - 1})">Trước</button>`;
  }

  for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
    html += `<button type="button" class="${baseClass} ${i === currentPage ? activeClass : ''}" onclick="changePage('${prefix}', ${i})">${i}</button>`;
  }

  if (currentPage < totalPages) {
    html += `<button type="button" class="${baseClass}" onclick="changePage('${prefix}', ${currentPage + 1})">Sau</button>`;
  }

  pagination.innerHTML = html;
}

function changePage(prefix, page) {
  switch (prefix) {
    case 'taikhoan':
      taiKhoanPage = page;
      loadTaiKhoan();
      break;
    case 'danhmuc':
      danhMucPage = page;
      loadDanhMuc();
      break;
    case 'donhang':
      donHangPage = page;
      loadDonHang();
      break;
    case 'sanpham':
      sanPhamPage = page;
      loadSanPham();
      break;
  }
}

// Event listeners
document.getElementById('searchTaiKhoan')?.addEventListener('input', debounce((e) => {
  taiKhoanSearch = e.target.value;
  taiKhoanPage = 1;
  loadTaiKhoan();
}, 500));

document.getElementById('searchDanhMuc')?.addEventListener('input', debounce((e) => {
  danhMucSearch = e.target.value;
  danhMucPage = 1;
  loadDanhMuc();
}, 500));

document.getElementById('searchDonHang')?.addEventListener('input', debounce((e) => {
  donHangSearch = e.target.value;
  donHangPage = 1;
  loadDonHang();
}, 500));

document.getElementById('filterTrangThaiDonHang')?.addEventListener('change', (e) => {
  donHangTrangThai = e.target.value;
  donHangPage = 1;
  loadDonHang();
});

document.getElementById('searchSanPham')?.addEventListener('input', debounce((e) => {
  sanPhamSearch = e.target.value;
  sanPhamPage = 1;
  loadSanPham();
}, 500));

document.getElementById('filterDanhMucSanPham')?.addEventListener('change', (e) => {
  sanPhamDanhMuc = e.target.value;
  sanPhamPage = 1;
  loadSanPham();
});

document.getElementById('filterTrangThaiSanPham')?.addEventListener('change', (e) => {
  sanPhamTrangThai = e.target.value;
  sanPhamPage = 1;
  loadSanPham();
});

// Page size changes
['taikhoan', 'danhmuc', 'donhang', 'sanpham'].forEach(prefix => {
  document.getElementById(`pageSize${prefix.charAt(0).toUpperCase() + prefix.slice(1)}`)?.addEventListener('change', (e) => {
    const pageSize = parseInt(e.target.value);
    switch (prefix) {
      case 'taikhoan':
        taiKhoanPageSize = pageSize;
        taiKhoanPage = 1;
        loadTaiKhoan();
        break;
      case 'danhmuc':
        danhMucPageSize = pageSize;
        danhMucPage = 1;
        loadDanhMuc();
        break;
      case 'donhang':
        donHangPageSize = pageSize;
        donHangPage = 1;
        loadDonHang();
        break;
      case 'sanpham':
        sanPhamPageSize = pageSize;
        sanPhamPage = 1;
        loadSanPham();
        break;
    }
  });
});

// Logout
function initLogout() {
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
      localStorage.removeItem('idTaiKhoan');
      localStorage.removeItem('tenTaiKhoan');
      window.location.href = './index.html';
    }
  });
}

// Utility functions
function formatCurrency(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN');
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Modal functions
function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    // Close on background click
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        hideModal(modalId);
      }
    });
  }
}

function hideModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }
}

// TaiKhoan CRUD
function initTaiKhoanModal() {
  const modal = document.getElementById('modalTaiKhoan');
  const form = document.getElementById('formTaiKhoan');
  const btnAdd = document.getElementById('btnAddTaiKhoan');
  const btnClose = document.getElementById('closeModalTaiKhoan');
  const btnCancel = document.getElementById('cancelModalTaiKhoan');

  btnAdd?.addEventListener('click', () => {
    document.getElementById('modalTaiKhoanTitle').textContent = 'Thêm tài khoản';
    form.reset();
    document.getElementById('taiKhoanId').value = '';
    showModal('modalTaiKhoan');
  });

  btnClose?.addEventListener('click', () => hideModal('modalTaiKhoan'));
  btnCancel?.addEventListener('click', () => hideModal('modalTaiKhoan'));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('taiKhoanId').value;
    const data = {
      hoTen: document.getElementById('taiKhoanHoTen').value,
      email: document.getElementById('taiKhoanEmail').value,
      matKhau: document.getElementById('taiKhoanMatKhau').value,
      soDienThoai: document.getElementById('taiKhoanSoDienThoai').value || null,
      diaChi: document.getElementById('taiKhoanDiaChi').value || null,
      trangThai: document.getElementById('taiKhoanTrangThai').value === 'true'
    };

    try {
      if (id) {
        // Update
        if (!data.matKhau) delete data.matKhau;
        const res = await request(`/QuanLy/QuanLyTaiKhoan/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Cập nhật tài khoản thành công', 'success');
          hideModal('modalTaiKhoan');
          loadTaiKhoan();
        }
      } else {
        // Create
        const res = await request('/QuanLy/QuanLyTaiKhoan', {
          method: 'POST',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Tạo tài khoản thành công', 'success');
          hideModal('modalTaiKhoan');
          loadTaiKhoan();
        }
      }
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'danger');
    }
  });
}

window.editTaiKhoan = async (id) => {
  try {
    const res = await request(`/QuanLy/QuanLyTaiKhoan/${id}`);
    if (res.code === 200) {
      const data = res.data;
      document.getElementById('modalTaiKhoanTitle').textContent = 'Cập nhật tài khoản';
      document.getElementById('taiKhoanId').value = data.id;
      document.getElementById('taiKhoanHoTen').value = data.hoTen || '';
      document.getElementById('taiKhoanEmail').value = data.email || '';
      document.getElementById('taiKhoanMatKhau').value = '';
      document.getElementById('taiKhoanSoDienThoai').value = data.soDienThoai || '';
      document.getElementById('taiKhoanDiaChi').value = data.diaChi || '';
      document.getElementById('taiKhoanTrangThai').value = data.trangThai ? 'true' : 'false';
      showModal('modalTaiKhoan');
    }
  } catch (error) {
    showToast('Lỗi khi tải thông tin tài khoản: ' + error.message, 'danger');
  }
};

window.deleteTaiKhoan = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa tài khoản này?')) return;
  try {
    const res = await request(`/QuanLy/QuanLyTaiKhoan/${id}`, { method: 'DELETE' });
    if (res.code === 200) {
      showToast('Xóa tài khoản thành công', 'success');
      loadTaiKhoan();
    }
  } catch (error) {
    showToast('Lỗi: ' + error.message, 'danger');
  }
};

// DanhMuc CRUD
function initDanhMucModal() {
  const modal = document.getElementById('modalDanhMuc');
  const form = document.getElementById('formDanhMuc');
  const btnAdd = document.getElementById('btnAddDanhMuc');
  const btnClose = document.getElementById('closeModalDanhMuc');
  const btnCancel = document.getElementById('cancelModalDanhMuc');

  btnAdd?.addEventListener('click', () => {
    document.getElementById('modalDanhMucTitle').textContent = 'Thêm danh mục';
    form.reset();
    document.getElementById('danhMucId').value = '';
    showModal('modalDanhMuc');
  });

  btnClose?.addEventListener('click', () => hideModal('modalDanhMuc'));
  btnCancel?.addEventListener('click', () => hideModal('modalDanhMuc'));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('danhMucId').value;
    const data = {
      tenDanhMuc: document.getElementById('danhMucTen').value
    };

    try {
      if (id) {
        const res = await request(`/QuanLy/QuanLyDanhMuc/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Cập nhật danh mục thành công', 'success');
          hideModal('modalDanhMuc');
          loadDanhMuc();
        }
      } else {
        const res = await request('/QuanLy/QuanLyDanhMuc', {
          method: 'POST',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Tạo danh mục thành công', 'success');
          hideModal('modalDanhMuc');
          loadDanhMuc();
        }
      }
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'danger');
    }
  });
}

window.editDanhMuc = async (id) => {
  try {
    const res = await request(`/QuanLy/QuanLyDanhMuc/${id}`);
    if (res.code === 200) {
      const data = res.data;
      document.getElementById('modalDanhMucTitle').textContent = 'Cập nhật danh mục';
      document.getElementById('danhMucId').value = data.id;
      document.getElementById('danhMucTen').value = data.tenDanhMuc || '';
      showModal('modalDanhMuc');
    }
  } catch (error) {
    showToast('Lỗi khi tải thông tin danh mục: ' + error.message, 'danger');
  }
};

window.deleteDanhMuc = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa danh mục này?')) return;
  try {
    const res = await request(`/QuanLy/QuanLyDanhMuc/${id}`, { method: 'DELETE' });
    if (res.code === 200) {
      showToast('Xóa danh mục thành công', 'success');
      loadDanhMuc();
    }
  } catch (error) {
    showToast('Lỗi: ' + error.message, 'danger');
  }
};

// DonHang CRUD
function initDonHangModal() {
  const modalView = document.getElementById('modalDonHang');
  const modalEdit = document.getElementById('modalDonHangEdit');
  const form = document.getElementById('formDonHang');
  const btnCloseView = document.getElementById('closeModalDonHang');
  const btnCloseEdit = document.getElementById('closeModalDonHangEdit');
  const btnCancelEdit = document.getElementById('cancelModalDonHangEdit');

  btnCloseView?.addEventListener('click', () => hideModal('modalDonHang'));
  btnCloseEdit?.addEventListener('click', () => hideModal('modalDonHangEdit'));
  btnCancelEdit?.addEventListener('click', () => hideModal('modalDonHangEdit'));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('donHangId').value;
    const data = {
      trangThai: document.getElementById('donHangTrangThai').value,
      tenNguoiNhan: document.getElementById('donHangTenNguoiNhan').value || null,
      diaChiGiaoHang: document.getElementById('donHangDiaChi').value || null,
      sdtnguoiNhan: document.getElementById('donHangSdt').value || null,
      tongTien: document.getElementById('donHangTongTien').value ? parseFloat(document.getElementById('donHangTongTien').value) : null
    };

    try {
      const res = await request(`/QuanLy/QuanLyDonHang/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      if (res.code === 200) {
        showToast('Cập nhật đơn hàng thành công', 'success');
        hideModal('modalDonHangEdit');
        loadDonHang();
      }
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'danger');
    }
  });
}

window.viewDonHang = async (id) => {
  try {
    const res = await request(`/QuanLy/QuanLyDonHang/${id}`);
    if (res.code === 200) {
      const data = res.data;
      const detailHtml = `
        <div class="space-y-6">
          <div class="grid grid-cols-2 gap-6">
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">ID đơn hàng</p>
              <p class="text-white text-[1.4rem] font-semibold">#${data.id}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Ngày đặt</p>
              <p class="text-white text-[1.4rem] font-semibold">${formatDate(data.ngayDat)}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Khách hàng</p>
              <p class="text-white text-[1.4rem] font-semibold">${data.tenTaiKhoan || data.emailTaiKhoan || '-'}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Tổng tiền</p>
              <p class="text-white text-[1.4rem] font-semibold">${formatCurrency(data.tongTien || 0)}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Trạng thái</p>
              <p class="text-white text-[1.4rem] font-semibold">${data.trangThai || '-'}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Tên người nhận</p>
              <p class="text-white text-[1.4rem] font-semibold">${data.tenNguoiNhan || '-'}</p>
            </div>
            <div class="glass-card rounded-xl p-4 col-span-2">
              <p class="text-white/60 text-[1rem] mb-2">Địa chỉ giao hàng</p>
              <p class="text-white text-[1.4rem] font-semibold">${data.diaChiGiaoHang || '-'}</p>
            </div>
            <div class="glass-card rounded-xl p-4">
              <p class="text-white/60 text-[1rem] mb-2">Số điện thoại</p>
              <p class="text-white text-[1.4rem] font-semibold">${data.sdtnguoiNhan || '-'}</p>
            </div>
          </div>
          <div class="mt-6">
            <p class="mb-4 text-white/90 text-[1.2rem] font-semibold">Chi tiết sản phẩm</p>
            <div class="space-y-3">
              ${data.chiTiet && data.chiTiet.length > 0 ? data.chiTiet.map(item => `
                <div class="glass-card rounded-xl p-4">
                  <p class="text-white text-[1.2rem] font-semibold mb-2">${item.tenSanPham || 'Sản phẩm #' + item.sanPhamId}</p>
                  <p class="text-white/70 text-[1rem]">Số lượng: ${item.soLuong} | Đơn giá: ${formatCurrency(item.donGia || 0)}</p>
                </div>
              `).join('') : '<p class="text-white/60 text-[1rem]">Không có chi tiết</p>'}
            </div>
          </div>
          ${data.thanhToan && data.thanhToan.length > 0 ? `
          <div class="mt-6">
            <p class="mb-4 text-white/90 text-[1.2rem] font-semibold">Thông tin thanh toán</p>
            <div class="space-y-3">
              ${data.thanhToan.map(item => `
                <div class="glass-card rounded-xl p-4">
                  <p class="text-white text-[1.2rem] font-semibold mb-2">${item.phuongThuc || '-'}</p>
                  <p class="text-white/70 text-[1rem]">Số tiền: ${formatCurrency(item.soTien || 0)} | Trạng thái: ${item.trangThai || '-'}</p>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}
        </div>
      `;
      document.getElementById('donHangDetail').innerHTML = detailHtml;
      showModal('modalDonHang');
    }
  } catch (error) {
    showToast('Lỗi khi tải thông tin đơn hàng: ' + error.message, 'danger');
  }
};

window.editDonHang = async (id) => {
  try {
    const res = await request(`/QuanLy/QuanLyDonHang/${id}`);
    if (res.code === 200) {
      const data = res.data;
      document.getElementById('donHangId').value = data.id;
      document.getElementById('donHangTrangThai').value = data.trangThai || 'Chờ xử lý';
      document.getElementById('donHangTenNguoiNhan').value = data.tenNguoiNhan || '';
      document.getElementById('donHangDiaChi').value = data.diaChiGiaoHang || '';
      document.getElementById('donHangSdt').value = data.sdtnguoiNhan || '';
      document.getElementById('donHangTongTien').value = data.tongTien || '';
      showModal('modalDonHangEdit');
    }
  } catch (error) {
    showToast('Lỗi khi tải thông tin đơn hàng: ' + error.message, 'danger');
  }
};

window.deleteDonHang = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa đơn hàng này?')) return;
  try {
    const res = await request(`/QuanLy/QuanLyDonHang/${id}`, { method: 'DELETE' });
    if (res.code === 200) {
      showToast('Xóa đơn hàng thành công', 'success');
      loadDonHang();
    }
  } catch (error) {
    showToast('Lỗi: ' + error.message, 'danger');
  }
};

// SanPham CRUD
async function loadDanhMucForSanPhamModal() {
  try {
    const res = await request('/QuanLy/QuanLyDanhMuc?pageSize=100');
    if (res.code === 200 && res.data) {
      const select = document.getElementById('sanPhamDanhMuc');
      select.innerHTML = '<option value="">Chọn danh mục</option>' +
        res.data.map(dm => `<option value="${dm.id}">${dm.tenDanhMuc}</option>`).join('');
    }
  } catch (error) {
    console.error('Error loading danh muc:', error);
  }
}

function initSanPhamModal() {
  const modal = document.getElementById('modalSanPham');
  const form = document.getElementById('formSanPham');
  const btnAdd = document.getElementById('btnAddSanPham');
  const btnClose = document.getElementById('closeModalSanPham');
  const btnCancel = document.getElementById('cancelModalSanPham');

  btnAdd?.addEventListener('click', async () => {
    document.getElementById('modalSanPhamTitle').textContent = 'Thêm sản phẩm';
    form.reset();
    document.getElementById('sanPhamId').value = '';
    await loadDanhMucForSanPhamModal();
    showModal('modalSanPham');
  });

  btnClose?.addEventListener('click', () => hideModal('modalSanPham'));
  btnCancel?.addEventListener('click', () => hideModal('modalSanPham'));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('sanPhamId').value;
    const data = {
      tenSanPham: document.getElementById('sanPhamTen').value,
      moTa: document.getElementById('sanPhamMoTa').value || null,
      gia: parseFloat(document.getElementById('sanPhamGia').value),
      soLuong: parseInt(document.getElementById('sanPhamSoLuong').value) || 0,
      danhMucId: document.getElementById('sanPhamDanhMuc').value ? parseInt(document.getElementById('sanPhamDanhMuc').value) : null,
      thuongHieu: document.getElementById('sanPhamThuongHieu').value || null,
      khuyenMai: document.getElementById('sanPhamKhuyenMai').value ? parseInt(document.getElementById('sanPhamKhuyenMai').value) : null,
      trangThai: document.getElementById('sanPhamTrangThai').value === 'true'
    };

    try {
      if (id) {
        const res = await request(`/QuanLy/QuanLySanPham/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Cập nhật sản phẩm thành công', 'success');
          hideModal('modalSanPham');
          loadSanPham();
        }
      } else {
        const res = await request('/QuanLy/QuanLySanPham', {
          method: 'POST',
          body: JSON.stringify(data)
        });
        if (res.code === 200) {
          showToast('Tạo sản phẩm thành công', 'success');
          hideModal('modalSanPham');
          loadSanPham();
        }
      }
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'danger');
    }
  });
}

window.editSanPham = async (id) => {
  try {
    const res = await request(`/QuanLy/QuanLySanPham/${id}`);
    if (res.code === 200) {
      const data = res.data;
      document.getElementById('modalSanPhamTitle').textContent = 'Cập nhật sản phẩm';
      document.getElementById('sanPhamId').value = data.id;
      document.getElementById('sanPhamTen').value = data.tenSanPham || '';
      document.getElementById('sanPhamMoTa').value = data.moTa || '';
      document.getElementById('sanPhamGia').value = data.gia || '';
      document.getElementById('sanPhamSoLuong').value = data.soLuong || '';
      document.getElementById('sanPhamThuongHieu').value = data.thuongHieu || '';
      document.getElementById('sanPhamKhuyenMai').value = data.khuyenMai || '';
      document.getElementById('sanPhamTrangThai').value = data.trangThai ? 'true' : 'false';
      await loadDanhMucForSanPhamModal();
      if (data.danhMucId) {
        document.getElementById('sanPhamDanhMuc').value = data.danhMucId;
      }
      showModal('modalSanPham');
    }
  } catch (error) {
    showToast('Lỗi khi tải thông tin sản phẩm: ' + error.message, 'danger');
  }
};

window.deleteSanPham = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
  try {
    const res = await request(`/QuanLy/QuanLySanPham/${id}`, { method: 'DELETE' });
    if (res.code === 200) {
      showToast('Xóa sản phẩm thành công', 'success');
      loadSanPham();
    }
  } catch (error) {
    showToast('Lỗi: ' + error.message, 'danger');
  }
};


