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

// ---------- LIVE AI BACKEND (Render) ----------
const AI_BACKEND_URL = "https://portfolio-1u1r.onrender.com/chat";

async function getBotReply(msg) {
  try {
    const res = await fetch(AI_BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg })
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (data && data.reply) return data.reply;
    throw new Error("No reply field");
  } catch (err) {
    console.error("AI backend error:", err);
    return fallbackReply(msg);
  }
}

// ---------- FALLBACK (if Render is asleep / offline) ----------
function fallbackReply(msg) {
  const q = msg.toLowerCase().trim();

  if (/^(hi|hello|hey|salam|assalam|good morning|good evening)/.test(q)) {
    return 'Hello! 👋 I\'m Maruf\'s AI assistant. The AI is waking up right now — please ask again in a few seconds, or email <strong>marufill967@gmail.com</strong>.';
  }
  if (q.includes('service') || q.includes('work') || q.includes('offer')) {
    return 'Maruf builds <strong>AI Chatbots & Lead Automation</strong>, <strong>Python Automation</strong>, <strong>Custom Web Apps</strong>, and provides <strong>monthly maintenance</strong>.';
  }
  if (q.includes('price') || q.includes('cost') || q.includes('budget')) {
    return 'Projects usually start around <strong>$150–$800+</strong>, with flexible monthly retainers too. Share your goal in the Contact form for a free quote!';
  }
  if (q.includes('parcel') || q.includes('shield')) {
    return '<strong>ParcelShieldBD</strong> is Maruf\'s Django SaaS for e-commerce — courier risk checker with a Bangla AI chatbot. Live demo: <a href="https://maruf967.pythonanywhere.com" target="_blank" class="text-emerald-400 underline">maruf967.pythonanywhere.com</a>';
  }
  if (q.includes('contact') || q.includes('hire') || q.includes('email')) {
    return 'Reach Maruf at <strong>marufill967@gmail.com</strong> or use the Contact form below.';
  }
  return 'Sorry, the AI is temporarily unavailable. Please email <strong>marufill967@gmail.com</strong> or try again in a few seconds.';
}

async function handleSend() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMsg(text, true);
  chatInput.value = '';

  const typing = document.createElement('div');
  typing.className = 'bg-slate-800/80 text-slate-400 p-3 rounded-xl rounded-tl-none max-w-[85%] italic';
  typing.textContent = 'Typing...';
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  const reply = await getBotReply(text);
  typing.remove();
  addMsg(reply, false);
}

chatSend.addEventListener('click', handleSend);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

// --- Interactive Project Demo Modal ---
const modal = document.createElement('div');
modal.id = 'demo-modal';
modal.className = 'hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4';
modal.innerHTML = `
  <div class="w-full max-w-lg rounded-2xl bg-[#0b111e] border border-white/15 p-6 shadow-2xl relative">
    <button id="demo-close" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg">✕</button>
    <div id="demo-content"></div>
  </div>`;
document.body.appendChild(modal);

const demoContent = document.getElementById('demo-content');
document.getElementById('demo-close').onclick = () => modal.classList.add('hidden');
modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };

function openParcelDemo() {
  demoContent.innerHTML = `
    <span class="text-xs px-2 py-1 rounded bg-emerald-500/15 text-emerald-400 font-medium">Live Interactive Preview</span>
    <h3 class="text-xl font-bold text-white mt-3">ParcelShieldBD — Courier Risk Check</h3>
    <p class="text-xs text-slate-400 mt-1">Test how the Python engine evaluates customer delivery history across Steadfast, Pathao & RedX.</p>
    <div class="mt-4 flex gap-2">
      <input id="phone-test" type="text" value="01711000000" class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-white text-sm" placeholder="Enter phone (e.g. 01711...)" />
      <button onclick="runParcelCheck()" class="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm">Check</button>
    </div>
    <div class="mt-2 flex gap-2 text-[11px]">
      <button onclick="document.getElementById('phone-test').value='01711000000';runParcelCheck()" class="text-emerald-400 underline">Try Safe Customer</button>
      <button onclick="document.getElementById('phone-test').value='01999888777';runParcelCheck()" class="text-rose-400 underline">Try High-Risk Customer</button>
    </div>
    <div id="parcel-result" class="mt-4 p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-300">Click <strong>Check</strong> to run demo scan...</div>`;
  modal.classList.remove('hidden');
}

window.runParcelCheck = function () {
  const num = document.getElementById('phone-test').value.trim();
  const isRisk = num.endsWith('777') || num.includes('999');
  document.getElementById('parcel-result').innerHTML = isRisk
    ? `<div class="text-rose-400 font-bold text-sm">⚠ HIGH RISK (38% Delivery Rate)</div>
       <p class="mt-1 text-slate-400">Steadfast: 2 Delivered / 4 Returned • Pathao: 1/2 • RedX: 0/2</p>
       <p class="mt-2 text-amber-300">Recommendation: Request advance delivery charge before shipping.</p>`
    : `<div class="text-emerald-400 font-bold text-sm">✓ VERIFIED SAFE (96% Delivery Rate)</div>
       <p class="mt-1 text-slate-400">Steadfast: 14 Delivered / 0 Returned • Pathao: 8/1 • RedX: 5/0</p>
       <p class="mt-2 text-emerald-300">Recommendation: Safe for Cash on Delivery (COD).</p>`;
};

function openSyncDemo() {
  demoContent.innerHTML = `
    <span class="text-xs px-2 py-1 rounded bg-sky-500/15 text-sky-400 font-medium">Workflow Simulator</span>
    <h3 class="text-xl font-bold text-white mt-3">E-Com Order Sync Engine</h3>
    <p class="text-xs text-slate-400 mt-1">Watch how my Python pipeline automates order processing in seconds.</p>
    <div id="sync-steps" class="mt-4 space-y-2 text-xs text-slate-400 bg-slate-900/90 p-4 rounded-xl border border-white/10 font-mono">
      <div>> Ready to execute automation pipeline...</div>
    </div>
    <button onclick="runSyncSim()" class="mt-4 w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm">Run Live Pipeline</button>`;
  modal.classList.remove('hidden');
}

window.runSyncSim = function () {
  const box = document.getElementById('sync-steps');
  const steps = [
    '<div class="text-emerald-400">✓ [0.2s] Fetched 14 new store orders via API</div>',
    '<div class="text-emerald-400">✓ [0.6s] Verified courier risk scores via ParcelShieldBD</div>',
    '<div class="text-sky-400">✓ [1.1s] Generated PDF invoices & synced Google Sheets</div>',
    '<div class="text-white font-bold">🚀 [1.4s] Sent instant WhatsApp confirmations — 100% Automated!</div>'
  ];
  box.innerHTML = '';
  steps.forEach((s, i) => setTimeout(() => { box.innerHTML += s; }, i * 450));
};

const projectCards = document.querySelectorAll('#work .bento-card');
if (projectCards.length >= 3) {
  const labels = ['● Production System — Test Live Demo →', '● Click to Launch AI Bot →', '● Click to Run Simulator →'];
  projectCards.forEach((card, idx) => {
    card.classList.add('cursor-pointer');
    const tag = card.querySelector('span:last-child');
    if (tag) tag.textContent = labels[idx];
  });
  projectCards[0].addEventListener('click', openParcelDemo);
  projectCards[1].addEventListener('click', () => {
    toggleChat(true);
    addMsg('Booking Bot Demo activated! Ask me about <strong>services</strong>, <strong>pricing</strong>, or say <strong>hi</strong>.', false);
  });
  projectCards[2].addEventListener('click', openSyncDemo);
}
