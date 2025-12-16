import { request, buildQuery, showToast } from './api.js';
import { getUserId, requireUserId } from './userState.js';

const SUPPORT_ADMIN_ID = 5; // ID tài khoản admin/hỗ trợ (mặc định 5)

const selectors = {
  messagesContainer: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  supportName: document.getElementById('chatSupportName'),
};

let lastMessageTime = null;
let pollingInterval = null;

const formatTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) {
    return 'Hôm nay';
  } else if (d.toDateString() === yesterday.toDateString()) {
    return 'Hôm qua';
  } else {
    return d.toLocaleDateString('vi-VN');
  }
};

const createMessageElement = (message, isUser) => {
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${isUser ? 'user' : 'bot'}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.innerHTML = isUser ? '<i class="bi bi-person-fill"></i>' : '<i class="bi bi-headset"></i>';

  const bubble = document.createElement('div');
  bubble.className = `message-bubble ${isUser ? 'user' : 'bot'}`;
  bubble.textContent = message.noiDung || message;

  const timeDiv = document.createElement('div');
  timeDiv.className = 'message-time';
  if (typeof message === 'object' && message.thoiGian) {
    const timeStr = formatTime(message.thoiGian);
    const dateStr = formatDate(message.thoiGian);
    timeDiv.textContent = `${dateStr} ${timeStr}`;
  } else {
    timeDiv.textContent = formatTime(new Date());
  }

  messageDiv.appendChild(avatar);
  messageDiv.appendChild(bubble);
  messageDiv.appendChild(timeDiv);

  return messageDiv;
};

const appendMessage = (message, isUser = false) => {
  if (!selectors.messagesContainer) return;

  // Xóa empty state nếu có
  const emptyState = selectors.messagesContainer.querySelector('.empty-chat');
  if (emptyState) {
    emptyState.remove();
  }

  const messageEl = createMessageElement(message, isUser);
  selectors.messagesContainer.appendChild(messageEl);
  selectors.messagesContainer.scrollTop = selectors.messagesContainer.scrollHeight;
};

const loadChatHistory = async () => {
  try {
    const taiKhoanId = requireUserId();
    // Gọi API GET lich-su với taiKhoanId và nguoiNhanId (optional)
    const response = await request(
      `/TinNhan/lich-su${buildQuery({ taiKhoanId, nguoiNhanId: SUPPORT_ADMIN_ID })}`
    );

    if (response?.data && response.data.length > 0) {
      selectors.messagesContainer.innerHTML = '';
      response.data.forEach((msg) => {
        const isUser = msg.nguoiGuiId === taiKhoanId;
        appendMessage(msg, isUser);
        if (msg.thoiGian) {
          const msgTime = new Date(msg.thoiGian);
          if (!lastMessageTime || msgTime > lastMessageTime) {
            lastMessageTime = msgTime;
          }
        }
      });
    } else {
      // Nếu không có tin nhắn, giữ nguyên empty state
      const emptyState = selectors.messagesContainer.querySelector('.empty-chat');
      if (!emptyState) {
        selectors.messagesContainer.innerHTML = `
          <div class="empty-chat">
            <div>
              <i class="bi bi-chat-dots" style="font-size: 4.8rem; display: block; margin-bottom: 1.6rem; opacity: 0.3;"></i>
              <p>Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!</p>
            </div>
          </div>
        `;
      }
    }
  } catch (error) {
    console.error('Lỗi tải lịch sử chat:', error);
    showToast('Không thể tải lịch sử tin nhắn', 'danger');
  }
};

const sendMessage = async (content) => {
  try {
    const taiKhoanId = requireUserId();
    
    // Gọi API POST GuiTinNhan với taiKhoanId trong query và body TinNhanCreateDTO
    const response = await request(`/TinNhan${buildQuery({ taiKhoanId })}`, {
      method: 'POST',
      body: JSON.stringify({
        nguoiNhanId: SUPPORT_ADMIN_ID,
        noiDung: content,
      }),
    });

    // Hiển thị tin nhắn vừa gửi ngay lập tức
    appendMessage({ noiDung: content, thoiGian: new Date() }, true);
    lastMessageTime = new Date();
    
    // Bắt đầu polling tin nhắn mới sau khi gửi
    startPolling();
    
    showToast('Đã gửi tin nhắn thành công', 'success');
  } catch (error) {
    console.error('Lỗi gửi tin nhắn:', error);
    showToast(error.message || 'Không thể gửi tin nhắn', 'danger');
  }
};

const checkNewMessages = async () => {
  try {
    const taiKhoanId = getUserId();
    if (!taiKhoanId) return;

    const queryParams = { taiKhoanId };
    if (lastMessageTime) {
      queryParams.thoiGianCuoi = lastMessageTime.toISOString();
    }

    const response = await request(`/TinNhan/tin-nhan-moi${buildQuery(queryParams)}`);

    if (response?.data && response.data.length > 0) {
      response.data.forEach((msg) => {
        appendMessage(msg, false);
        if (msg.thoiGian) {
          const msgTime = new Date(msg.thoiGian);
          if (!lastMessageTime || msgTime > lastMessageTime) {
            lastMessageTime = msgTime;
          }
        }
      });
    }
  } catch (error) {
    console.error('Lỗi kiểm tra tin nhắn mới:', error);
  }
};

const startPolling = () => {
  if (pollingInterval) return;
  
  // Kiểm tra tin nhắn mới mỗi 3 giây
  pollingInterval = setInterval(() => {
    checkNewMessages();
  }, 3000);
};

const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
};

const initChat = () => {
  // Kiểm tra đăng nhập
  const userId = getUserId();
  if (!userId) {
    if (selectors.messagesContainer) {
      selectors.messagesContainer.innerHTML = `
        <div class="empty-chat">
          <div>
            <i class="bi bi-exclamation-triangle" style="font-size: 4.8rem; display: block; margin-bottom: 1.6rem; color: #f59e0b;"></i>
            <p>Vui lòng đăng nhập để sử dụng tính năng chat</p>
            <a href="dangnhap.html" class="btn btn-primary mt-3">Đăng nhập</a>
          </div>
        </div>
      `;
    }
    if (selectors.chatForm) {
      selectors.chatForm.style.display = 'none';
    }
    return;
  }

  // Load lịch sử chat ngay khi vào trang (gọi API GET lich-su)
  loadChatHistory();

  // Bắt đầu polling tin nhắn mới
  startPolling();

  // Xử lý form gửi tin nhắn (gọi API POST GuiTinNhan khi ấn gửi)
  selectors.chatForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = selectors.chatInput?.value.trim();
    if (!content) {
      showToast('Vui lòng nhập nội dung tin nhắn', 'warning');
      return;
    }

    selectors.chatInput.value = '';
    await sendMessage(content);
  });

  // Cập nhật tên hỗ trợ nếu có thông tin
  loadSupportInfo();
};

const loadSupportInfo = async () => {
  try {
    const response = await request(`/TaiKhoan/thong-tin?taiKhoanId=${SUPPORT_ADMIN_ID}`);
    if (response?.data?.hoTen && selectors.supportName) {
      selectors.supportName.textContent = response.data.hoTen;
    }
  } catch (error) {
    console.error('Không thể tải thông tin hỗ trợ:', error);
  }
};

// Dọn dẹp khi rời trang
window.addEventListener('beforeunload', () => {
  stopPolling();
});

document.addEventListener('DOMContentLoaded', initChat);

