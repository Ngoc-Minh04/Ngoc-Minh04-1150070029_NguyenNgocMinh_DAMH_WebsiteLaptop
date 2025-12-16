// Page transition animations
export const initPageTransitions = () => {
  // Add fade out animation when navigating away
  document.querySelectorAll('a[href], button[onclick*="location"], button[onclick*="window"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      // Only apply to internal links
      const href = link.getAttribute('href');
      const isInternalLink = href && !href.startsWith('http') && !href.startsWith('//') && !href.startsWith('#');
      
      if (isInternalLink && !link.hasAttribute('data-no-transition')) {
        e.preventDefault();
        const targetUrl = href || link.getAttribute('onclick')?.match(/['"]([^'"]+)['"]/)?.[1];
        
        if (targetUrl) {
          // Add fade out class
          document.body.style.opacity = '0';
          document.body.style.transition = 'opacity 0.3s ease-out';
          
          setTimeout(() => {
            window.location.href = targetUrl;
          }, 300);
        }
      }
    });
  });
};

// Smooth scroll to top on page load
export const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  // Reset body opacity
  document.body.style.opacity = '1';
  
  // Scroll to top smoothly
  scrollToTop();
  
  // Initialize page transitions (optional, can be disabled if too aggressive)
  // initPageTransitions();
});

