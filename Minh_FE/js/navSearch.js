// Global navbar search handler
document.addEventListener('DOMContentLoaded', () => {
  const navSearchForm = document.getElementById('nav-search-form');
  const navSearchInput = document.getElementById('navSearchInput');

  navSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchTerm = navSearchInput?.value?.trim() || '';
    
    if (!searchTerm) {
      return;
    }

    // Nếu đang ở trang sanpham.html, trigger tìm kiếm trực tiếp
    if (window.location.pathname.includes('sanpham.html')) {
      // Dispatch custom event để sanpham.js xử lý
      const event = new CustomEvent('navSearch', { detail: { term: searchTerm } });
      window.dispatchEvent(event);
    } else {
      // Redirect đến trang sản phẩm với query string
      window.location.href = `./sanpham.html?search=${encodeURIComponent(searchTerm)}`;
    }
  });
});

