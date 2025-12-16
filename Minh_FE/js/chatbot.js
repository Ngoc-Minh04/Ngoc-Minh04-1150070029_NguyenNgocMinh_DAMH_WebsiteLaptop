import { request, showToast } from './api.js';    
import { getUserId, getUserName } from './userState.js';

const SUPPORT_ADMIN_ID = 1; // Id tài khoản admin/hỗ trợ để nhận tin nhắn
const FAQ_URL = './data/faq.json';

const defaultFaq = {
  'thanh toan vnpay':
    'Bạn chọn phương thức VnPay khi thanh toán, hệ thống sẽ tạo liên kết và chuyển bạn sang cổng VnPay để hoàn tất.',
  'phi van chuyen':
    'Phí vận chuyển mặc định là 30.000đ, hiển thị ở giỏ hàng và bước thanh toán.',
  'doi tra hang':
    'Bạn có thể yêu cầu đổi trả trong 7 ngày nếu sản phẩm còn nguyên tem và hóa đơn, hãy nhắn hỗ trợ để được xử lý.',
  'trang thai don hang':
    "Vào trang Đơn hàng để xem trạng thái và chi tiết; đơn mới tạo sẽ là 'Chờ xử lý'.",
};

let faqCache = [];

const normalize = (s) =>
  s
    ?.toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || '';

const loadFaq = async () => {
  if (faqCache.length) return faqCache;
  try {
    const res = await fetch(FAQ_URL);
    const data = await res.json();
    faqCache = Object.entries(data || {}).map(([k, v]) => ({
      key: k,
      norm: normalize(k),
      answer: v,
    }));
  } catch (err) {
    console.warn('Không tải được FAQ', err);
    // fallback dùng defaultFaq nếu fetch lỗi
    if (!faqCache.length) {
      faqCache = Object.entries(defaultFaq).map(([k, v]) => ({
        key: k,
        norm: normalize(k),
        answer: v,
      }));
    }
  }
  // Nếu file trống, vẫn dùng defaultFaq
  if (!faqCache.length) {
    faqCache = Object.entries(defaultFaq).map(([k, v]) => ({
      key: k,
      norm: normalize(k),
      answer: v,
    }));
  }
  return faqCache;
};

const findAnswer = (question) => {
  const q = normalize(question);
  if (!q) return null;
  let best = { score: 0, answer: null };
  for (const item of faqCache) {
    if (!item.norm) continue;
    // Ưu tiên match chứa qua lại
    const containMatch = q.includes(item.norm) || item.norm.includes(q);
    let score = containMatch ? 1 : 0;
    if (!score) {
      const words = item.norm.split(' ').filter(Boolean);
      const common = words.filter((w) => q.includes(w)).length;
      score = common / words.length;
    }
    if (score > best.score) {
      best = { score, answer: item.answer };
    }
  }
  return best.score >= 0.5 ? best.answer : null;
};

const createChatbotUI = () => {
  if (document.getElementById('chatbot-widget')) return;

  const wrapper = document.createElement('div');
  wrapper.id = 'chatbot-widget';
  wrapper.className = 'chatbot-widget';
  wrapper.innerHTML = `
    <button id="chatbot-toggle" class="chatbot-toggle-btn" aria-label="Chat hỗ trợ">
      <i class="bi bi-chat-dots-fill"></i>
    </button>
    <div id="chatbot-panel" class="chatbot-panel">
      <div class="chatbot-header">
        <div>
          <div class="chatbot-title">Trợ lý Shop Bán Hàng</div>
          <div class="chatbot-subtitle" id="chatbot-user-label">Hỗ trợ khách hàng trực tuyến</div>
        </div>
        <button id="chatbot-close" class="chatbot-close-btn" aria-label="Đóng">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
      <div id="chatbot-messages" class="chatbot-messages">
        <div class="chatbot-message chatbot-message-bot">
          <div class="chatbot-message-bubble">
            Xin chào! Bạn cần hỗ trợ gì về đơn hàng, sản phẩm hay tài khoản?
          </div>
          <div class="chatbot-message-time">Hệ thống</div>
        </div>
      </div>
      <form id="chatbot-form" class="chatbot-input-area">
        <input
          id="chatbot-input"
          class="chatbot-input"
          type="text"
          placeholder="Nhập câu hỏi của bạn..."
          autocomplete="off"
        />
        <button type="submit" class="chatbot-send-btn">
          <i class="bi bi-send-fill"></i>
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(wrapper);

  const toggleBtn = document.getElementById('chatbot-toggle');
  const panel = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('chatbot-close');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');

  const updateUserLabel = () => {
    const label = document.getElementById('chatbot-user-label');
    const id = getUserId();
    const name = getUserName?.();
    if (!label) return;
    if (id) {
      label.textContent = name
        ? `Đang hỗ trợ: ${name} (#${id})`
        : `Đang hỗ trợ tài khoản #${id}`;
    } else {
      label.textContent = 'Bạn chưa đăng nhập - vẫn có thể đặt câu hỏi cơ bản';
    }
  };

  updateUserLabel();

  const appendMessage = (text, type = 'user') => {
    const container = document.getElementById('chatbot-messages');
    if (!container) return;
    const messageEl = document.createElement('div');
    messageEl.className =
      type === 'user' ? 'chatbot-message chatbot-message-user' : 'chatbot-message chatbot-message-bot';
    messageEl.innerHTML = `
      <div class="chatbot-message-bubble">${text}</div>
      <div class="chatbot-message-time">${type === 'user' ? 'Bạn' : 'Hệ thống'}</div>
    `;
    container.appendChild(messageEl);
    container.scrollTop = container.scrollHeight;
  };

  const handleSend = async (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content) return;

    appendMessage(content, 'user');
    input.value = '';

    // Tra cứu FAQ cục bộ trước
    await loadFaq();
    const localAnswer = findAnswer(content);
    if (localAnswer) {
      appendMessage(localAnswer, 'bot');
      return;
    }

    // Không gọi API nữa, chỉ trả lời cục bộ
    const fallbackReply =
      'Mình chưa có câu trả lời chính xác cho câu hỏi này. Bạn có thể xem thêm ở trang Sản phẩm / Đơn hàng hoặc liên hệ trực tiếp admin.';
    appendMessage(fallbackReply, 'bot');
  };

  toggleBtn?.addEventListener('click', () => {
    panel?.classList.toggle('is-open');
  });
  closeBtn?.addEventListener('click', () => {
    panel?.classList.remove('is-open');
  });
  form?.addEventListener('submit', handleSend);
};

document.addEventListener('DOMContentLoaded', () => {
  // Không khởi tạo trên trang adminDashboard
  const isAdminDashboard = window.location.pathname.toLowerCase().includes('admindashboard.html');
  if (!isAdminDashboard) {
    createChatbotUI();
  }
});


