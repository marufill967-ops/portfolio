lucide.createIcons();

const chatWindow = document.getElementById('chat-window');
const chatToggle = document.getElementById('chat-toggle');
const openBotBtn = document.getElementById('open-bot-btn');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

const toggleChat = (forceOpen = false) => {
  if (forceOpen) chatWindow.classList.remove('hidden');
  else chatWindow.classList.toggle('hidden');
  chatInput.focus();
};

chatToggle.addEventListener('click', () => toggleChat());
openBotBtn.addEventListener('click', () => toggleChat(true));
chatClose.addEventListener('click', () => chatWindow.classList.add('hidden'));

function addMsg(text, isUser = false) {
  const div = document.createElement('div');
  div.className = isUser
    ? 'bg-emerald-500 text-slate-950 font-medium p-3 rounded-xl rounded-tr-none ml-auto max-w-[85%]'
    : 'bg-slate-800/80 text-slate-200 p-3 rounded-xl rounded-tl-none max-w-[85%]';
  div.innerHTML = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotReply(msg) {
  const q = msg.toLowerCase();
  if (q.includes('service') || q.includes('work') || q.includes('do')) {
    return 'I build <strong>AI Chatbots</strong>, <strong>Python Automations</strong>, and <strong>Custom Web Apps</strong>, plus ongoing monthly support.';
  }
  if (q.includes('price') || q.includes('cost') || q.includes('budget')) {
    return 'Projects depend on scope (typically $150–$800+ or flexible monthly retainers). Share your goal in the Contact form for a free quote!';
  }
  if (q.includes('parcel')) {
    return '<strong>ParcelShieldBD</strong> is my SaaS tool that checks courier delivery history in real time to prevent fake e-commerce orders.';
  }
  if (q.includes('hire') || q.includes('contact') || q.includes('email')) {
    return 'Scroll down to the <strong>Contact Form</strong> or click Email/LinkedIn to message Amr Bil Maruf directly!';
  }
  if (q.includes('hi') || q.includes('hello') || q.includes('hey')) {
    return 'Hello! Ask me about <strong>services</strong>, <strong>pricing</strong>, <strong>ParcelShieldBD</strong>, or how to <strong>hire</strong> Maruf.';
  }
  return 'Great question! Try asking about <strong>services</strong>, <strong>pricing</strong>, <strong>ParcelShieldBD</strong>, or click <strong>Hire Me</strong> above.';
}

function handleSend() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMsg(text, true);
  chatInput.value = '';
  setTimeout(() => addMsg(getBotReply(text), false), 350);
}

chatSend.addEventListener('click', handleSend);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleSend();
});

document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('form-status').classList.remove('hidden');
  e.target.reset();
});