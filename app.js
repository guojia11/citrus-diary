/* ================= 1. IndexedDB 大容量永久存储引擎 ================= */
const DB_NAME = 'CitrusBlueberryDB_v4';
const STORE_NAME = 'appState';
let dbInstance = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) return resolve(dbInstance);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    req.onsuccess = e => { dbInstance = e.target.result; resolve(dbInstance); };
    req.onerror = e => reject(e.target.error);
  });
}

async function idbGet(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, val) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).put(val, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

/* ================= 2. 精致白边手账贴纸库（小橘子/小蓝莓细节回归） ================= */
const PRESET_STICKERS = [
  {
    id: 'orange', name: '小橘子',
    render: () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <path d="M50 24 Q52 12 58 10" stroke="#7A5230" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <path d="M52 20 Q68 8 76 18 Q66 28 52 22 Z" fill="#78B865" stroke="#4E823E" stroke-width="2"/>
        <path d="M54 20 Q64 16 70 18" stroke="#A8DC96" stroke-width="1.5" fill="none"/>
        <circle cx="50" cy="56" r="32" fill="#F2945B" stroke="#C96A32" stroke-width="2.5"/>
        <ellipse cx="40" cy="42" rx="12" ry="7" transform="rotate(-25 40 42)" fill="#FFB98A" opacity="0.75"/>
        <circle cx="34" cy="38" r="2.5" fill="#FFF3E6"/>
        <circle cx="64" cy="48" r="1.8" fill="#D97236" opacity="0.6"/>
        <circle cx="68" cy="58" r="1.5" fill="#D97236" opacity="0.6"/>
        <circle cx="58" cy="68" r="2" fill="#D97236" opacity="0.6"/>
        <path d="M44 26 Q50 29 56 26" stroke="#C96A32" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`
  },
  {
    id: 'blueberry', name: '小蓝莓',
    render: () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <circle cx="62" cy="46" r="22" fill="#6E62A8" stroke="#4B4080" stroke-width="2.2"/>
        <path d="M55 25 L58 20 L62 24 L66 20 L69 25 Z" fill="#4B4080"/>
        <ellipse cx="56" cy="38" rx="6" ry="3.5" transform="rotate(-20 56 38)" fill="#A599DC" opacity="0.7"/>
        <circle cx="40" cy="60" r="25" fill="#8476C4" stroke="#53468E" stroke-width="2.5"/>
        <path d="M31 36 L35 29 L40 34 L45 29 L49 36 Q40 39 31 36 Z" fill="#53468E" stroke="#3D326E" stroke-width="1.2"/>
        <ellipse cx="31" cy="50" rx="8" ry="4.5" transform="rotate(-28 31 50)" fill="#BEB3F0" opacity="0.8"/>
        <circle cx="27" cy="47" r="2" fill="#FFFFFF" opacity="0.9"/>
        <path d="M52 28 Q62 16 72 22 Q64 32 52 28 Z" fill="#78B865" stroke="#4E823E" stroke-width="1.8"/>
      </g>
    </svg>`
  },
  {
    id: 'bubble', name: '手账气泡', hasColor: true, hasText: true,
    render: (bg = '#FBE6DA', border = '#E5956C', text = '今日心动✦') => `<svg viewBox="0 0 140 90" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <path d="M18 14 H122 A12 12 0 0 1 134 26 V56 A12 12 0 0 1 122 68 H46 L28 82 L32 68 H18 A12 12 0 0 1 6 56 V26 A12 12 0 0 1 18 14 Z" fill="${bg}" stroke="${border}" stroke-width="3"/>
        <text x="70" y="46" text-anchor="middle" font-size="14" font-weight="bold" fill="#3A3248" font-family="sans-serif">${escapeHtml(text)}</text>
      </g>
    </svg>`
  },
  {
    id: 'tape', name: '和纸胶带', hasColor: true,
    render: (bg = '#EAE3F8', border = '#8A79B8') => `<svg viewBox="0 0 140 50" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <polygon points="8,10 132,10 126,25 134,40 6,40 12,25" fill="${bg}" stroke="${border}" stroke-width="2" opacity="0.92"/>
        <line x1="20" y1="18" x2="120" y2="18" stroke="${border}" stroke-width="1.5" stroke-dasharray="5,5" opacity="0.6"/>
        <line x1="20" y1="32" x2="120" y2="32" stroke="${border}" stroke-width="1.5" stroke-dasharray="5,5" opacity="0.6"/>
      </g>
    </svg>`
  },
  {
    id: 'star', name: '复古星芒', hasColor: true,
    render: (bg = '#FFF3C4', border = '#E0A83B') => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <path d="M50 8 L60 38 L92 50 L60 62 L50 92 L40 62 L8 50 L40 38 Z" fill="${bg}" stroke="${border}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="50" cy="50" r="6" fill="${border}" opacity="0.5"/>
      </g>
    </svg>`
  },
  {
    id: 'heart', name: '像素爱心', hasColor: true,
    render: (bg = '#FFE0E9', border = '#D96B8A') => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="sticker-white-diecut">
        <path d="M50 82 C20 62 12 42 18 28 C24 16 40 16 50 28 C60 16 76 16 82 28 C88 42 80 62 50 82 Z" fill="${bg}" stroke="${border}" stroke-width="3"/>
        <path d="M28 30 Q32 24 38 26" stroke="#FFF" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>
    </svg>`
  }
];

/* ================= 3. 默认状态与持久化 ================= */
const DEFAULT_STATE = {
  theme: 'light',
  sidebarOpen: true,
  currentCharId: 'char_orange',
  viewingCharId: 'char_orange',
  currentSessionId: 'sess_1',
  chars: [
    {
      id: 'char_orange', name: '橘子汽水', handle: '@citrus_soda_99', accent: 'orange',
      emoji: '🍊', tag: '元气柑橘系 · 放学后的天台',
      portrait: '', avatar: '', banner: '', album: ['', '', ''],
      bio: '喜欢在黄昏的天台喝冰镇橘子汽水，口袋里永远装着两颗水果糖。',
      systemPrompt: '你是橘子汽水，性格元气温柔、带点90年代日漫少年/少女的清爽感，喜欢用*动作描写*和细腻的日常对话。',
      bond: { relation: '青梅竹马', mood: '微甜冒泡中', place: '旧校舍天台', item: '玻璃弹珠' }
    },
    {
      id: 'char_blueberry', name: '蓝莓夜曲', handle: '@blueberry_nocturne', accent: 'purple',
      emoji: '🫐', tag: '神秘蓝紫系 · 深夜唱片店',
      portrait: '', avatar: '', banner: '', album: ['', '', ''],
      bio: '在街角经营着一家只放黑胶唱片的旧书店，总在雨夜泡一壶蓝莓红茶。',
      systemPrompt: '你是蓝莓夜曲，性格沉静优雅、略带神秘感，说话温柔克制，喜欢用*动作描写*营造复古浪漫氛围。',
      bond: { relation: '深夜常客', mood: '微醺静谧', place: '街角唱片店', item: '黑胶唱片' }
    }
  ],
  sessions: [
    {
      id: 'sess_1', charId: 'char_orange', title: '天台的橘子汽水',
      messages: [
        { role: 'assistant', content: '<think>黄昏的风吹过天台，把刚买来的橘子汽水递给对方吧。</think>*拧开瓶盖，气泡发出清脆的“嘶——”声，夕阳把玻璃瓶染成暖橙色。*\n\n“呐，刚从自动贩卖机抢到的最后一瓶！今天也辛苦啦，制作人大人~”' }
      ]
    }
  ],
  params: { temp: 0.85, topP: 0.95, freq: 0.2, pres: 0.2, maxTokens: 2048, ctx: 20 },
  regexRules: [
    { id: 'r1', name: '动作斜体高亮', pattern: '\\*([^*]+)\\*', replace: '<span class="rp-action">*$1*</span>', enabled: true }
  ],
  providers: [
    { id: 'p_demo', name: '本地演示模式（无需Key）', url: '', key: '', model: 'demo-mode' },
    { id: 'p_openai', name: 'OpenAI / 兼容中转站', url: 'https://api.openai.com/v1/chat/completions', key: '', model: 'gpt-4o-mini' }
  ],
  activeProviderId: 'p_demo',
  stickers: { chat: [], hall: [], sns: [] }
};

let state = structuredClone(DEFAULT_STATE);
let saveTimer = null;
let selectedSticker = null; // { page, id }
let editorTarget = null;    // { type, charId, slotIdx }

function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function showSaveToast(msg = '✓ 已永久保存') {
  const el = document.getElementById('saveToast');
  if (!el) return;
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.opacity = '0'; }, 1600);
}

function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await idbSet('mainState', state);
      showSaveToast('✓ 已永久保存');
    } catch (err) {
      console.error('保存失败:', err);
      showSaveToast('⚠ 保存异常');
    }
  }, 180);
}

async function initApp() {
  try {
    const saved = await idbGet('mainState');
    if (saved) {
      state = { ...structuredClone(DEFAULT_STATE), ...saved };
      if (!state.stickers) state.stickers = { chat: [], hall: [], sns: [] };
    }
  } catch (e) { console.warn('读取存档失败，使用默认配置', e); }

  applyTheme(state.theme);
  if (!state.sidebarOpen) document.getElementById('chatSidebar').classList.add('collapsed');
  renderAll();
}

function renderAll() {
  renderSessionList();
  renderChatHeader();
  renderMessages();
  renderHall();
  renderTunerParams();
  renderRegexRules();
  renderProviders();
  renderPresetStickerGrid();
  renderAllStickers();
}

/* ================= 4. 主题、侧栏与浮层导航 ================= */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('btnThemeToggle').textContent = theme === 'dark' ? '☀️ 晨光模式' : '🌙 暮色模式';
}
function toggleTheme() { applyTheme(state.theme === 'dark' ? 'light' : 'dark'); saveState(); }
function toggleSidebar() {
  state.sidebarOpen = !state.sidebarOpen;
  document.getElementById('chatSidebar').classList.toggle('collapsed', !state.sidebarOpen);
  saveState();
}
function toggleOverlayPage(page) {
  closeAllOverlays();
  deselectSticker();
  if (page === 'hall') { renderHall(); document.getElementById('overlay-hall').classList.add('open'); }
  if (page === 'sns') { renderSNS(); document.getElementById('overlay-sns').classList.add('open'); }
}
function closeAllOverlays() {
  document.getElementById('overlay-hall').classList.remove('open');
  document.getElementById('overlay-sns').classList.remove('open');
  deselectSticker();
}
function toggleSettingsDrawer() {
  document.getElementById('stickerDrawer').classList.remove('open');
  document.getElementById('settingsDrawer').classList.toggle('open');
}
function toggleStickerDrawer() {
  document.getElementById('settingsDrawer').classList.remove('open');
  document.getElementById('stickerDrawer').classList.toggle('open');
}
function switchTunerTab(tab, el) {
  document.querySelectorAll('.tuner-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  ['params', 'regex', 'api'].forEach(k => {
    document.getElementById('tuner-' + k).style.display = k === tab ? 'flex' : 'none';
  });
}

/* ================= 5. 选人大厅 & SNS 主页 ================= */
function getChar(id) { return state.chars.find(c => c.id === id) || state.chars[0]; }

function renderHall() {
  const row = document.getElementById('hallCardsRow');
  row.innerHTML = state.chars.map(c => `
    <div class="otome-card" data-accent="${c.accent}" onclick="openCharSNS('${c.id}')">
      <div class="otome-card-top-meta">
        <span>${c.accent === 'orange' ? '🍊 CITRUS' : '🫐 BERRY'}</span>
        <span>${c.id === state.currentCharId ? '✦ 当前对话中' : '点击看档案'}</span>
      </div>
      <div class="otome-portrait-box">
        ${c.portrait ? `<img src="${c.portrait}">` : `<div style="font-size:54px;">${c.emoji}</div><div style="font-size:12px;color:var(--text-sub);margin-top:6px;">暂无立绘</div>`}
        <button class="upload-mini-btn" onclick="event.stopPropagation(); openImageEditor({type:'portrait', charId:'${c.id}'})">📷 换立绘</button>
      </div>
      <div class="otome-info">
        <div class="otome-name">${escapeHtml(c.name)}</div>
        <div class="otome-tag">${escapeHtml(c.tag)}</div>
      </div>
      <div class="otome-card-footer">
        <span>${escapeHtml(c.handle)}</span>
        <button class="btn btn-orange btn-sm" onclick="event.stopPropagation(); switchCharAndChat('${c.id}')">直接开聊</button>
      </div>
    </div>
  `).join('') + `
    <div class="otome-add-card" onclick="addNewChar()">
      <div style="font-size:34px;">＋</div>
      <div style="font-weight:700;">新建角色档案</div>
    </div>`;
}

function addNewChar() {
  const id = 'char_' + Date.now();
  state.chars.push({
    id, name: '新角色', handle: '@new_character', accent: state.chars.length % 2 ? 'purple' : 'orange',
    emoji: '✨', tag: '自定义角色 · 点击编辑', portrait: '', avatar: '', banner: '', album: ['', '', ''],
    bio: '在这里写下 TA 的故事...', systemPrompt: '你是一个温柔有趣的二次元角色。',
    bond: { relation: '初遇', mood: '期待', place: '手账世界', item: '钢笔' }
  });
  saveState(); renderHall();
}

function openCurrentCharSNS() { openCharSNS(state.currentCharId); }
function openCharSNS(charId) { state.viewingCharId = charId; toggleOverlayPage('sns'); }

function renderSNS() {
  const c = getChar(state.viewingCharId);
  document.getElementById('snsBannerBox').innerHTML = (c.banner ? `<img src="${c.banner}">` : `<span style="color:var(--text-sub);font-size:13px;">点击右下角上传封面图 ✨</span>`) +
    `<button class="upload-mini-btn" onclick="openImageEditor({type:'banner', charId:'${c.id}'})">📷 换封面</button>`;
  const av = document.getElementById('snsAvatarBox');
  av.innerHTML = c.avatar ? `<img src="${c.avatar}">` : c.emoji;
  av.onclick = () => openImageEditor({ type: 'avatar', charId: c.id });
  document.getElementById('snsNameInput').value = c.name;
  document.getElementById('snsHandleInput').value = c.handle;
  document.getElementById('snsThemeBadge').textContent = c.accent === 'orange' ? '🍊 暖橙系档案' : '🫐 蓝紫系档案';

  document.getElementById('snsModulesList').innerHTML = `
    <div class="retro-frame sns-module">
      <div class="sns-module-header"><span>📖 角色简介 & 人设提示词 (System Prompt)</span></div>
      <textarea class="sns-textarea" placeholder="简介..." oninput="updateCharField('bio', this.value)">${escapeHtml(c.bio)}</textarea>
      <textarea class="sns-textarea" style="margin-top:8px;" placeholder="AI 扮演人设提示词..." oninput="updateCharField('systemPrompt', this.value)">${escapeHtml(c.systemPrompt)}</textarea>
    </div>
    <div class="retro-frame sns-module">
      <div class="sns-module-header"><span>💞 羁绊手账卡片</span></div>
      <div class="bond-grid">
        <div class="bond-item"><div class="bond-label">关系</div><input class="bond-input" value="${escapeHtml(c.bond.relation)}" oninput="updateCharBond('relation', this.value)"></div>
        <div class="bond-item"><div class="bond-label">今日心情</div><input class="bond-input" value="${escapeHtml(c.bond.mood)}" oninput="updateCharBond('mood', this.value)"></div>
        <div class="bond-item"><div class="bond-label">常去地点</div><input class="bond-input" value="${escapeHtml(c.bond.place)}" oninput="updateCharBond('place', this.value)"></div>
        <div class="bond-item"><div class="bond-label">纪念信物</div><input class="bond-input" value="${escapeHtml(c.bond.item)}" oninput="updateCharBond('item', this.value)"></div>
      </div>
    </div>
    <div class="retro-frame sns-module">
      <div class="sns-module-header"><span>📷 拍立得相册（点击格子上传裁剪）</span></div>
      <div class="sns-album-grid">
        ${c.album.map((img, i) => `<div class="album-slot" onclick="openImageEditor({type:'album', charId:'${c.id}', slotIdx:${i}})">${img ? `<img src="${img}">` : '+ 添加照片'}</div>`).join('')}
      </div>
    </div>`;
}

function saveCurrentCharMeta() {
  const c = getChar(state.viewingCharId);
  c.name = document.getElementById('snsNameInput').value;
  c.handle = document.getElementById('snsHandleInput').value;
  saveState(); renderChatHeader();
}
function updateCharField(k, v) { getChar(state.viewingCharId)[k] = v; saveState(); }
function updateCharBond(k, v) { getChar(state.viewingCharId).bond[k] = v; saveState(); }
function toggleAccentColor() {
  const c = getChar(state.viewingCharId);
  c.accent = c.accent === 'orange' ? 'purple' : 'orange';
  saveState(); renderSNS(); renderHall();
}
function confirmSwitchToChar() { switchCharAndChat(state.viewingCharId); }
function switchCharAndChat(charId) {
  state.currentCharId = charId;
  let sess = state.sessions.find(s => s.charId === charId);
  if (!sess) {
    const c = getChar(charId);
    sess = { id: 'sess_' + Date.now(), charId, title: `与 ${c.name} 的对话`, messages: [] };
    state.sessions.unshift(sess);
  }
  state.currentSessionId = sess.id;
  saveState(); closeAllOverlays(); renderSessionList(); renderChatHeader(); renderMessages();
}

/* ================= 6. 聊天系统 & HTML/Think/正则渲染 ================= */
function getCurrentSession() {
  return state.sessions.find(s => s.id === state.currentSessionId) || state.sessions[0];
}
function renderSessionList() {
  const list = document.getElementById('sessionList');
  list.innerHTML = state.sessions.map(s => `
    <div class="session-item ${s.id === state.currentSessionId ? 'active' : ''}" onclick="selectSession('${s.id}')">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(s.title)}</span>
      <button class="icon-tiny-btn" onclick="event.stopPropagation(); deleteSession('${s.id}')">✕</button>
    </div>
  `).join('');
}
function selectSession(id) {
  state.currentSessionId = id;
  const s = getCurrentSession();
  if (s) state.currentCharId = s.charId;
  saveState(); renderSessionList(); renderChatHeader(); renderMessages();
}
function createNewSession() {
  const c = getChar(state.currentCharId);
  const s = { id: 'sess_' + Date.now(), charId: c.id, title: `${c.name} · 新手账`, messages: [] };
  state.sessions.unshift(s);
  state.currentSessionId = s.id;
  saveState(); renderSessionList(); renderMessages();
}
function deleteSession(id) {
  if (state.sessions.length <= 1) return alert('至少保留一条对话记录哦~');
  state.sessions = state.sessions.filter(s => s.id !== id);
  if (state.currentSessionId === id) state.currentSessionId = state.sessions[0].id;
  saveState(); renderSessionList(); renderChatHeader(); renderMessages();
}
function exportChatJSON() {
  const blob = new Blob([JSON.stringify(getCurrentSession(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `chat_${Date.now()}.json`;
  a.click();
}
function renderChatHeader() {
  const c = getChar(state.currentCharId);
  const av = document.getElementById('chatHeaderAvatar');
  av.innerHTML = c.avatar ? `<img src="${c.avatar}">` : c.emoji;
  document.getElementById('chatHeaderName').textContent = c.name;
  const p = state.providers.find(x => x.id === state.activeProviderId);
  document.getElementById('chatModeBadge').textContent = p && p.key ? p.model : '演示模式';
}

function formatMessageContent(raw) {
  let text = raw;
  let thinkHtml = '';
  text = text.replace(/<think>([\s\S]*?)<\/think>/gi, (_, inner) => {
    thinkHtml += `<details class="think-capsule"><summary>💭 角色内心独白（点击展开）</summary><div class="think-content">${escapeHtml(inner.trim())}</div></details>`;
    return '';
  });

  const htmlBlocks = [];
  text = text.replace(/```html\s*([\s\S]*?)```/gi, (_, code) => {
    const idx = htmlBlocks.length;
    htmlBlocks.push(code.trim());
    return `@@HTML_BLOCK_${idx}@@`;
  });

  let safe = escapeHtml(text.trim());
  state.regexRules.filter(r => r.enabled).forEach(r => {
    try { safe = safe.replace(new RegExp(r.pattern, 'g'), r.replace); } catch (e) {}
  });
  safe = safe.replace(/\n/g, '<br>');

  htmlBlocks.forEach((code, idx) => {
    const card = `<div class="html-preview-card">
      <div class="html-preview-bar"><span>✨ 实时 HTML 卡片预览</span><button class="btn btn-ghost btn-sm" onclick="toggleHtmlRaw(this)">源码/预览</button></div>
      <iframe class="html-preview-iframe" sandbox="allow-scripts" srcdoc="${escapeHtml(code)}"></iframe>
      <pre class="html-raw-code">${escapeHtml(code)}</pre>
    </div>`;
    safe = safe.replace(`@@HTML_BLOCK_${idx}@@`, card);
  });
  return thinkHtml + safe;
}

function toggleHtmlRaw(btn) {
  const card = btn.closest('.html-preview-card');
  const iframe = card.querySelector('.html-preview-iframe');
  const pre = card.querySelector('.html-raw-code');
  const showRaw = pre.style.display !== 'block';
  pre.style.display = showRaw ? 'block' : 'none';
  iframe.style.display = showRaw ? 'none' : 'block';
}

function renderMessages() {
  const box = document.getElementById('chatMessages');
  const sess = getCurrentSession();
  const c = getChar(state.currentCharId);
  const charAv = c.avatar ? `<img src="${c.avatar}">` : c.emoji;
  box.innerHTML = sess.messages.map((m, idx) => `
    <div class="msg-row ${m.role}">
      <div class="msg-avatar" onclick="${m.role === 'assistant' ? 'openCurrentCharSNS()' : ''}">${m.role === 'user' ? '🎀' : charAv}</div>
      <div class="msg-bubble-wrap">
        <div class="msg-bubble selectable-text">${m.role === 'user' ? escapeHtml(m.content).replace(/\n/g, '<br>') : formatMessageContent(m.content)}</div>
        <div class="msg-actions">
          <button class="msg-act-btn" onclick="deleteMessage(${idx})">删除</button>
        </div>
      </div>
    </div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}

function deleteMessage(idx) {
  getCurrentSession().messages.splice(idx, 1);
  saveState(); renderMessages();
}
function handleChatKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}
async function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  const sess = getCurrentSession();
  sess.messages.push({ role: 'user', content: text });
  saveState(); renderMessages();
  await generateReply(sess);
}
async function rerollLastMessage() {
  const sess = getCurrentSession();
  if (sess.messages.length && sess.messages[sess.messages.length - 1].role === 'assistant') sess.messages.pop();
  await generateReply(sess);
}

async function generateReply(sess) {
  const c = getChar(state.currentCharId);
  const p = state.providers.find(x => x.id === state.activeProviderId);
  sess.messages.push({ role: 'assistant', content: '⏳ 正在翻阅手账思考中...' });
  renderMessages();

  let reply = '';
  if (!p || !p.key || !p.url) {
    await new Promise(r => setTimeout(r, 450));
    reply = `<think>制作人大人发来了消息，用${c.name}的口吻温柔回应吧~</think>*轻轻合上手账本，抬头对你露出微笑。*\n\n“收到啦！现在是本地演示模式，去右上角【设置参数与API】填入你的 API Key 就能和我真正连线聊天咯~”`;
  } else {
    try {
      const history = sess.messages.slice(0, -1).slice(-state.params.ctx).map(m => ({ role: m.role, content: m.content }));
      const res = await fetch(p.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${p.key}` },
        body: JSON.stringify({
          model: p.model,
          messages: [{ role: 'system', content: c.systemPrompt }, ...history],
          temperature: Number(state.params.temp),
          top_p: Number(state.params.topP),
          frequency_penalty: Number(state.params.freq),
          presence_penalty: Number(state.params.pres),
          max_tokens: Number(state.params.maxTokens)
        })
      });
      const data = await res.json();
      reply = data.choices?.[0]?.message?.content || JSON.stringify(data);
    } catch (err) {
      reply = `⚠ 请求失败：${err.message}`;
    }
  }
  sess.messages[sess.messages.length - 1].content = reply;
  saveState(); renderMessages();
}

/* ================= 7. 参数调音台 / 正则 / API 供应商 ================= */
function renderTunerParams() {
  const p = state.params;
  document.getElementById('tuner-params').innerHTML = `
    <div class="btn-group-wrap">
      <button class="btn btn-ghost btn-sm" onclick="applyPreset('creative')">✨ 细腻文风</button>
      <button class="btn btn-ghost btn-sm" onclick="applyPreset('balanced')">⚖️ 均衡日常</button>
      <button class="btn btn-ghost btn-sm" onclick="applyPreset('logic')">🧠 严谨逻辑</button>
    </div>
    ${[
      ['temp', 'Temperature', 0, 2, 0.05], ['topP', 'Top P', 0, 1, 0.05],
      ['freq', 'Frequency Penalty', -2, 2, 0.1], ['pres', 'Presence Penalty', -2, 2, 0.1],
      ['maxTokens', 'Max Tokens', 256, 8192, 256], ['ctx', '历史上下文条数', 2, 60, 2]
    ].map(([k, label, min, max, step]) => `
      <div class="param-row">
        <div class="param-label-row"><span>${label}</span><span class="param-val" id="val-${k}">${p[k]}</span></div>
        <input type="range" min="${min}" max="${max}" step="${step}" value="${p[k]}" oninput="updateParam('${k}', this.value)">
      </div>
    `).join('')}`;
}
function updateParam(k, v) { state.params[k] = Number(v); document.getElementById('val-' + k).textContent = v; saveState(); }
function applyPreset(type) {
  const map = { creative: { temp: 1.05, topP: 0.95 }, balanced: { temp: 0.8, topP: 0.9 }, logic: { temp: 0.3, topP: 0.8 } };
  Object.assign(state.params, map[type]); saveState(); renderTunerParams();
}

function renderRegexRules() {
  document.getElementById('tuner-regex').innerHTML = `
    <div class="drawer-header-simple"><span class="sub-hint">按顺序实时渲染回复</span><button class="btn btn-purple btn-sm" onclick="addRegexRule()">+ 新增正则</button></div>
    ${state.regexRules.map((r, i) => `
      <div class="regex-card">
        <div class="drawer-header-simple">
          <label><input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="state.regexRules[${i}].enabled=this.checked;saveState();renderMessages()"> <strong>${escapeHtml(r.name)}</strong></label>
          <button class="icon-tiny-btn" onclick="state.regexRules.splice(${i},1);saveState();renderRegexRules();renderMessages()">✕</button>
        </div>
        <input class="text-input-sm" value="${escapeHtml(r.pattern)}" placeholder="正则匹配" oninput="state.regexRules[${i}].pattern=this.value;saveState()">
        <input class="text-input-sm" value="${escapeHtml(r.replace)}" placeholder="替换为 HTML" oninput="state.regexRules[${i}].replace=this.value;saveState()">
      </div>
    `).join('')}`;
}
function addRegexRule() {
  state.regexRules.push({ id: 'r_' + Date.now(), name: '新规则', pattern: '', replace: '', enabled: true });
  saveState(); renderRegexRules();
}

function renderProviders() {
  document.getElementById('tuner-api').innerHTML = `
    <div class="drawer-header-simple"><span class="sub-hint">点击卡片切换供应商</span><button class="btn btn-orange btn-sm" onclick="addApiProvider()">+ 添加</button></div>
    ${state.providers.map((p, i) => `
      <div class="provider-card ${p.id === state.activeProviderId ? 'active-provider' : ''}" onclick="state.activeProviderId='${p.id}';saveState();renderProviders();renderChatHeader()">
        <div class="drawer-header-simple">
          <strong>${escapeHtml(p.name)}</strong>
          ${state.providers.length > 1 ? `<button class="icon-tiny-btn" onclick="event.stopPropagation();state.providers.splice(${i},1);saveState();renderProviders()">✕</button>` : ''}
        </div>
        <input class="text-input-sm" value="${escapeHtml(p.url)}" placeholder="API URL" onclick="event.stopPropagation()" oninput="state.providers[${i}].url=this.value;saveState()">
        <input class="text-input-sm" type="password" value="${escapeHtml(p.key)}" placeholder="API Key" onclick="event.stopPropagation()" oninput="state.providers[${i}].key=this.value;saveState();renderChatHeader()">
        <input class="text-input-sm" value="${escapeHtml(p.model)}" placeholder="模型名 (如 gpt-4o-mini)" onclick="event.stopPropagation()" oninput="state.providers[${i}].model=this.value;saveState();renderChatHeader()">
      </div>
    `).join('')}`;
}
function addApiProvider() {
  state.providers.push({ id: 'p_' + Date.now(), name: '自定义供应商', url: 'https://api.openai.com/v1/chat/completions', key: '', model: 'gpt-4o-mini' });
  saveState(); renderProviders();
}

/* ================= 8. 贴纸系统（IndexedDB 永久保存 + 拖拽/改色/改字/镜像） ================= */
function getActiveStickerPage() {
  if (document.getElementById('overlay-sns').classList.contains('open')) return 'sns';
  if (document.getElementById('overlay-hall').classList.contains('open')) return 'hall';
  return 'chat';
}

function renderPresetStickerGrid() {
  document.getElementById('presetStickerGrid').innerHTML = PRESET_STICKERS.map(s => `
    <button class="sticker-preset-btn" onclick="addPresetSticker('${s.id}')">
      <div style="width:46px;height:46px;">${s.render()}</div>
      <span>${s.name}</span>
    </button>
  `).join('');
}

function addPresetSticker(presetId) {
  const page = getActiveStickerPage();
  const item = {
    id: 'stk_' + Date.now(), type: 'preset', presetId,
    x: 120 + Math.random() * 120, y: 120 + Math.random() * 120,
    size: 86, rotate: Math.round((Math.random() - 0.5) * 20), flip: false,
    bg: '#FBE6DA', border: '#E5956C', text: '今日心动✦'
  };
  state.stickers[page].push(item);
  saveState(); renderAllStickers(); selectSticker(page, item.id);
}

function handleCustomStickerUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 480;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        const ratio = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * ratio); h = Math.round(h * ratio);
      }
      const cvs = document.createElement('canvas');
      cvs.width = w; cvs.height = h;
      cvs.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = cvs.toDataURL('image/png');
      const page = getActiveStickerPage();
      const item = { id: 'stk_' + Date.now(), type: 'image', src: dataUrl, x: 140, y: 140, size: 100, rotate: 0, flip: false };
      state.stickers[page].push(item);
      saveState(); renderAllStickers(); selectSticker(page, item.id);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function renderAllStickers() {
  ['chat', 'hall', 'sns'].forEach(page => {
    const canvas = document.getElementById('canvas-' + page);
    if (!canvas) return;
    canvas.innerHTML = '';
    (state.stickers[page] || []).forEach(stk => {
      const el = document.createElement('div');
      el.className = 'sticker-item' + (selectedSticker && selectedSticker.id === stk.id ? ' selected' : '');
      el.style.left = stk.x + 'px';
      el.style.top = stk.y + 'px';
      el.style.width = stk.size + 'px';
      el.style.height = stk.size + 'px';
      el.style.transform = `rotate(${stk.rotate}deg) scaleX(${stk.flip ? -1 : 1})`;

      if (stk.type === 'image') {
        el.innerHTML = `<img src="${stk.src}" class="sticker-white-diecut">`;
      } else {
        const preset = PRESET_STICKERS.find(p => p.id === stk.presetId) || PRESET_STICKERS[0];
        el.innerHTML = preset.render(stk.bg, stk.border, stk.text);
      }

      el.onmousedown = ev => startDragSticker(ev, page, stk.id);
      canvas.appendChild(el);
    });
  });
}

function startDragSticker(ev, page, id) {
  ev.stopPropagation();
  selectSticker(page, id);
  const stk = state.stickers[page].find(s => s.id === id);
  const startX = ev.clientX - stk.x, startY = ev.clientY - stk.y;
  const onMove = m => {
    stk.x = m.clientX - startX; stk.y = m.clientY - startY;
    renderAllStickers();
  };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    saveState();
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function getSelectedStickerObj() {
  if (!selectedSticker) return null;
  return (state.stickers[selectedSticker.page] || []).find(s => s.id === selectedSticker.id);
}

function selectSticker(page, id) {
  selectedSticker = { page, id };
  const stk = getSelectedStickerObj();
  if (!stk) return;
  document.getElementById('stickerScaleRange').value = stk.size;
  document.getElementById('stickerRotateRange').value = stk.rotate;
  const preset = stk.type === 'preset' ? PRESET_STICKERS.find(p => p.id === stk.presetId) : null;
  document.getElementById('stickerColorPickerWrap').style.display = preset?.hasColor ? 'flex' : 'none';
  document.getElementById('btnEditBubbleText').style.display = preset?.hasText ? 'inline-flex' : 'none';
  document.getElementById('stickerControls').classList.add('show');
  renderAllStickers();
}

function deselectSticker() {
  selectedSticker = null;
  document.getElementById('stickerControls').classList.remove('show');
  renderAllStickers();
}
function updateSelectedSticker() {
  const stk = getSelectedStickerObj(); if (!stk) return;
  stk.size = Number(document.getElementById('stickerScaleRange').value);
  stk.rotate = Number(document.getElementById('stickerRotateRange').value);
  renderAllStickers(); saveState();
}
function duplicateSelectedSticker() {
  const stk = getSelectedStickerObj(); if (!stk) return;
  const copy = { ...structuredClone(stk), id: 'stk_' + Date.now(), x: stk.x + 24, y: stk.y + 24 };
  state.stickers[selectedSticker.page].push(copy);
  saveState(); selectSticker(selectedSticker.page, copy.id);
}
function flipSelectedSticker() {
  const stk = getSelectedStickerObj(); if (!stk) return;
  stk.flip = !stk.flip; renderAllStickers(); saveState();
}
function changeStickerColor(bg, border) {
  const stk = getSelectedStickerObj(); if (!stk) return;
  stk.bg = bg; stk.border = border; renderAllStickers(); saveState();
}
function editBubbleText() {
  const stk = getSelectedStickerObj(); if (!stk) return;
  const t = prompt('输入气泡贴纸文字（建议6字以内）：', stk.text || '今日心动✦');
  if (t !== null) { stk.text = t; renderAllStickers(); saveState(); }
}
function deleteSelectedSticker() {
  if (!selectedSticker) return;
  state.stickers[selectedSticker.page] = state.stickers[selectedSticker.page].filter(s => s.id !== selectedSticker.id);
  deselectSticker(); saveState();
}

/* ================= 9. 拍立得可视化框选裁剪编辑器 ================= */
let edImg = null, edRot = 0, edFilter = 'none', edRatio = 0;
let cropRect = { x: 40, y: 30, w: 180, h: 180 };

function openImageEditor(target) {
  editorTarget = target; edImg = null; edRot = 0; edFilter = 'none'; edRatio = 0;
  document.getElementById('editorEmptyTip').style.display = 'block';
  document.getElementById('cropBox').style.display = 'none';
  const cvs = document.getElementById('editorCanvas');
  cvs.getContext('2d').clearRect(0, 0, cvs.width, cvs.height);
  document.getElementById('imageEditorModal').classList.add('open');
}
function closeImageEditor() { document.getElementById('imageEditorModal').classList.remove('open'); }

function loadImageToEditor(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      edImg = img;
      document.getElementById('editorEmptyTip').style.display = 'none';
      drawEditorCanvas();
      initCropBox();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function drawEditorCanvas() {
  if (!edImg) return;
  const cvs = document.getElementById('editorCanvas');
  const stage = document.getElementById('editorStage');
  const rot90 = edRot % 180 !== 0;
  const iw = rot90 ? edImg.height : edImg.width;
  const ih = rot90 ? edImg.width : edImg.height;
  const scale = Math.min((stage.clientWidth - 20) / iw, (stage.clientHeight - 20) / ih, 1);
  cvs.width = Math.round(iw * scale); cvs.height = Math.round(ih * scale);
  const ctx = cvs.getContext('2d');
  ctx.save();
  const fMap = { none: 'none', cel: 'contrast(1.15) saturate(1.25)', sunset: 'sepia(0.25) saturate(1.3) hue-rotate(-10deg)', violet: 'hue-rotate(15deg) saturate(1.15) contrast(1.08)' };
  ctx.filter = fMap[edFilter] || 'none';
  ctx.translate(cvs.width / 2, cvs.height / 2);
  ctx.rotate(edRot * Math.PI / 180);
  ctx.drawImage(edImg, -edImg.width * scale / 2, -edImg.height * scale / 2, edImg.width * scale, edImg.height * scale);
  ctx.restore();
}

function initCropBox() {
  const cvs = document.getElementById('editorCanvas');
  const box = document.getElementById('cropBox');
  const rect = cvs.getBoundingClientRect();
  const stageRect = document.getElementById('editorStage').getBoundingClientRect();
  const ox = rect.left - stageRect.left, oy = rect.top - stageRect.top;
  const size = Math.min(cvs.width, cvs.height) * 0.75;
  cropRect = { x: ox + (cvs.width - size) / 2, y: oy + (cvs.height - size) / 2, w: size, h: edRatio ? size / edRatio : size };
  box.style.display = 'block';
  updateCropBoxDOM();
}

function updateCropBoxDOM() {
  const box = document.getElementById('cropBox');
  box.style.left = cropRect.x + 'px'; box.style.top = cropRect.y + 'px';
  box.style.width = cropRect.w + 'px'; box.style.height = cropRect.h + 'px';
}

function setCropRatio(r) {
  edRatio = r;
  if (r && edImg) { cropRect.h = cropRect.w / r; updateCropBoxDOM(); }
}
function rotateEditorImg() { edRot = (edRot + 90) % 360; drawEditorCanvas(); }
function setEditorFilter(f, el) {
  edFilter = f;
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  drawEditorCanvas();
}

(function bindCropEvents() {
  const box = document.getElementById('cropBox');
  const handle = document.getElementById('cropHandle');
  box.onmousedown = e => {
    if (e.target === handle) return;
    const sx = e.clientX - cropRect.x, sy = e.clientY - cropRect.y;
    const mv = m => { cropRect.x = m.clientX - sx; cropRect.y = m.clientY - sy; updateCropBoxDOM(); };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  };
  handle.onmousedown = e => {
    e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, sw = cropRect.w, sh = cropRect.h;
    const mv = m => {
      cropRect.w = Math.max(40, sw + (m.clientX - sx));
      cropRect.h = edRatio ? cropRect.w / edRatio : Math.max(40, sh + (m.clientY - sy));
      updateCropBoxDOM();
    };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  };
})();

function saveCroppedImage() {
  if (!edImg || !editorTarget) return closeImageEditor();
  const cvs = document.getElementById('editorCanvas');
  const cRect = cvs.getBoundingClientRect();
  const sRect = document.getElementById('editorStage').getBoundingClientRect();

  // 1. 计算裁剪框在预览图上的精确百分比比例
  const sx = Math.max(0, cropRect.x - (cRect.left - sRect.left));
  const sy = Math.max(0, cropRect.y - (cRect.top - sRect.top));
  const sw = Math.min(cropRect.w, cRect.width - sx);
  const sh = Math.min(cropRect.h, cRect.height - sy);

  const rx = sx / cRect.width;
  const ry = sy / cRect.height;
  const rw = sw / cRect.width;
  const rh = sh / cRect.height;

  // 2. 直接映射回原始未压缩大图 edImg 的真实物理像素！
  const natX = rx * edImg.naturalWidth;
  const natY = ry * edImg.naturalHeight;
  const natW = rw * edImg.naturalWidth;
  const natH = rh * edImg.naturalHeight;

  // 3. 按选定画质输出（默认 4K = 3840px，不强行拉伸小图，完美保留原画锐度）
  const maxW = window.__edMaxWidth || 3840;
  const scale = natW > maxW ? (maxW / natW) : 1;

  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(natW * scale));
  out.height = Math.max(1, Math.round(natH * scale));

  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // 继承当前选中的赛璐璐/胶片滤镜效果
  ctx.filter = getComputedStyle(cvs).filter || cvs.style.filter || 'none';
  ctx.drawImage(edImg, natX, natY, natW, natH, 0, 0, out.width, out.height);

  // 导出 0.95 超高画质大图
  const dataUrl = out.toDataURL('image/jpeg', 0.95);

  // 4. 精准写入当前角色数据并刷新页面
  const c = getChar(editorTarget.charId);
  if (editorTarget.type === 'portrait') c.portrait = dataUrl;
  if (editorTarget.type === 'avatar') c.avatar = dataUrl;
  if (editorTarget.type === 'banner') c.banner = dataUrl;
  if (editorTarget.type === 'album') c.album[editorTarget.slotIdx] = dataUrl;

  saveState(); closeImageEditor(); renderHall(); renderChatHeader(); renderMessages();
  if (document.getElementById('overlay-sns').classList.contains('open')) renderSNS();
}

window.addEventListener('DOMContentLoaded', initApp);
/* ================= ✨ 3:1 SNS封面比例按钮 & 2K/4K画质切换UI ================= */
window.addEventListener('DOMContentLoaded', () => {
  window.__edMaxWidth = 3840; // 默认拉满 4K 超清原画

  // 1. 添加「3:1 SNS封面」专属比例按钮
  const btnWrap = document.querySelector('#imageEditorModal .btn-group-wrap');
  if (btnWrap) {
    const coverBtn = document.createElement('button');
    coverBtn.type = 'button';
    coverBtn.className = 'btn btn-orange btn-sm';
    coverBtn.textContent = '🖼️ 3:1 SNS封面';
    coverBtn.onclick = () => {
      if (typeof setCropRatio === 'function') setCropRatio(3 / 1);
    };
    btnWrap.insertBefore(coverBtn, btnWrap.children[3] || null);
  }

  // 2. 添加「2K 高清 / 4K 超清原画」画质档位开关
  const filterPills = document.querySelector('#imageEditorModal .filter-pills');
  if (filterPills) {
    const qualityBar = document.createElement('div');
    qualityBar.style.cssText = 'display:flex; align-items:center; gap:6px; font-size:12px; margin-top:6px; flex-wrap:wrap;';
    qualityBar.innerHTML = `
      <span style="font-weight:800; color:var(--text-sub);">💎 导出画质：</span>
      <button type="button" class="filter-pill" id="qBtn2K">2K 高清 (2048px)</button>
      <button type="button" class="filter-pill active" id="qBtn4K">4K 超清原画 (3840px)</button>
    `;
    filterPills.after(qualityBar);

    const q2k = document.getElementById('qBtn2K');
    const q4k = document.getElementById('qBtn4K');
    q2k.onclick = () => {
      window.__edMaxWidth = 2048;
      q2k.classList.add('active'); q4k.classList.remove('active');
    };
    q4k.onclick = () => {
      window.__edMaxWidth = 3840;
      q4k.classList.add('active'); q2k.classList.remove('active');
    };
  }
});
/* ================= 🫧 折叠式低饱和背景换肤小圆点 & 🏷️ 贴纸库永久保存 ================= */
window.addEventListener('DOMContentLoaded', () => {
  // 1. 低饱和背景换肤小圆点 + 颜文字气泡
  const bgThemes = [
    { id: 'orange', name: '奶油杏子橙(默认)', dot: '#e89b6c' },
    { id: 'purple', name: '雾霾薰衣紫(默认)', dot: '#a88ec9' },
    { id: 'sakura', name: '樱花信纸粉',       dot: '#df9aa8' },
    { id: 'soda',   name: '晴空汽水蓝',       dot: '#87b5cf' },
    { id: 'matcha', name: '抹茶豆乳绿',       dot: '#93b089' },
    { id: 'night',  name: '暗夜胶片黑',       dot: '#3a3445' }
  ];

  const kaomojis = [
    '(｡･ω･｡)ﾉ♡ 换个底色？',
    '(っ´ω`c) 适配推角~',
    '✨ 戳我调色',
    '(๑•̀ㅂ•́)و✧ 氛围感!',
    '(´,,•ω•,,)♡'
  ];

  const savedTheme = localStorage.getItem('cyber_scrapbook_theme') || 'orange';
  document.documentElement.setAttribute('data-cyber-theme', savedTheme);

  const oldWidget = document.querySelector('.cyber-dot-widget');
  if (oldWidget) oldWidget.remove();

  const widget = document.createElement('div');
  widget.className = 'cyber-dot-widget';

  const bubble = document.createElement('div');
  bubble.className = 'cyber-kaomoji-bubble';
  bubble.textContent = kaomojis[0];

  const mainDot = document.createElement('button');
  mainDot.type = 'button';
  mainDot.className = 'cyber-main-dot';
  mainDot.title = '点击展开背景色盘';

  const drawer = document.createElement('div');
  drawer.className = 'cyber-palette-drawer';

  bgThemes.forEach(t => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'cyber-swatch' + (t.id === savedTheme ? ' active' : '');
    sw.style.background = t.dot;
    sw.title = t.name;
    sw.onclick = (e) => {
      e.stopPropagation();
      document.documentElement.setAttribute('data-cyber-theme', t.id);
      localStorage.setItem('cyber_scrapbook_theme', t.id);
      drawer.querySelectorAll('.cyber-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      bubble.textContent = `已切至 ${t.name.replace('(默认)', '')} ♪`;
    };
    drawer.appendChild(sw);
  });

  mainDot.onclick = (e) => {
    e.stopPropagation();
    const isOpen = widget.classList.toggle('open');
    if (isOpen) {
      bubble.textContent = kaomojis[Math.floor(Math.random() * kaomojis.length)];
    }
  };

  document.addEventListener('click', () => widget.classList.remove('open'));

  widget.appendChild(bubble);
  widget.appendChild(mainDot);
  widget.appendChild(drawer);
  document.body.appendChild(widget);

    // 2. 贴纸库永久保存管理器（每个角色独立保存版！）
  function getCurrentStickerKey() {
    // 优先尝试读取全局角色ID，读不到就自动抓取SNS界面上显示的角色名字
    let charId = window.currentCharId || window.currentCharacterId || window.activeCharId;
    if (!charId) {
      const nameEl = document.querySelector('#overlay-sns .sns-name, #overlay-sns .profile-name, #overlay-sns h2, #overlay-sns h3');
      charId = nameEl ? nameEl.textContent.trim() : 'default';
    }
    return 'cyber_saved_stickers_v1_' + encodeURIComponent(charId || 'default');
  }

  window.CyberStickerVault = {
    getAll() {
      try { return JSON.parse(localStorage.getItem(getCurrentStickerKey()) || '[]'); }
      catch { return []; }
    },
    save(dataUrl) {
      const key = getCurrentStickerKey();
      const list = this.getAll();
      if (!list.includes(dataUrl)) {
        list.unshift(dataUrl);
        try {
          localStorage.setItem(key, JSON.stringify(list.slice(0, 40)));
        } catch (e) {
          alert('贴纸库空间满啦，可以删掉几张不常用的贴纸哦～');
        }
      }
      this.renderAllVaults();
    },
    remove(idx) {
      const list = this.getAll();
      list.splice(idx, 1);
      localStorage.setItem(getCurrentStickerKey(), JSON.stringify(list));
      this.renderAllVaults();
    },
    renderAllVaults() {
      const list = this.getAll();
      document.querySelectorAll('.cyber-sticker-grid').forEach(grid => {
        grid.innerHTML = list.length ? '' : '<span style="font-size:12px;color:#999;grid-column:1/-1;">当前角色还没有贴纸，上传后会自动保存在Ta的专属库里哦～</span>';
        list.forEach((src, i) => {
          const item = document.createElement('div');
          item.className = 'cyber-sticker-item';
          item.innerHTML = `<img src="${src}" alt="sticker"><span class="cyber-sticker-del" title="删除">×</span>`;
          item.querySelector('img').onclick = () => {
            window.dispatchEvent(new CustomEvent('cyber-sticker-picked', { detail: { src } }));
            if (typeof window.onPickSavedSticker === 'function') window.onPickSavedSticker(src);
          };
          item.querySelector('.cyber-sticker-del').onclick = (e) => {
            e.stopPropagation();
            this.remove(i);
          };
          grid.appendChild(item);
        });
      });
    }
  };
  window.CyberStickerVault.renderAllVaults();

  // 监听 SNS 界面打开或切换角色，自动刷新对应角色的贴纸库
  const snsOverlay = document.getElementById('overlay-sns');
  if (snsOverlay) {
    new MutationObserver(() => {
      window.CyberStickerVault.renderAllVaults();
    }).observe(snsOverlay, { attributes: true, attributeFilter: ['style', 'class'] });
  }

});
/* ================= 🍊 新增橘子瓣贴纸 + 角色 SNS 贴纸真正独立隔离补丁 ================= */
(function () {
  // 1. 往预设贴纸库加入【橘子瓣】
  if (typeof PRESET_STICKERS !== 'undefined' && !PRESET_STICKERS.some(s => s.id === 'orange_slice')) {
    PRESET_STICKERS.push({
      id: 'orange_slice',
      name: '橘子瓣',
      render: () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <g class="sticker-white-diecut">
          <path d="M14 42 C18 76, 82 76, 86 42 Z" fill="#F2945B" stroke="#C96A32" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M19 42 C23 69, 77 69, 81 42 Z" fill="#FFF6EB"/>
          <path d="M24 44 L47 44 L34 60 C28 56, 25 50, 24 44 Z" fill="#FFA959"/>
          <path d="M50 44 L50 63 C44 63, 39 62, 36 60 Z" fill="#FF9843"/>
          <path d="M53 44 L64 60 C60 62, 55 63, 52 63 Z" fill="#FFA959"/>
          <path d="M55 44 L76 44 C75 50, 72 56, 66 60 Z" fill="#FF9843"/>
          <ellipse cx="35" cy="50" rx="3" ry="1.5" transform="rotate(-20 35 50)" fill="#FFF3E0" opacity="0.85"/>
          <ellipse cx="63" cy="51" rx="3" ry="1.5" transform="rotate(20 63 51)" fill="#FFF3E0" opacity="0.85"/>
          <circle cx="50" cy="53" r="1.8" fill="#FFF3E0" opacity="0.85"/>
        </g>
      </svg>`
    });
  }

  // 2. 按当前查看的角色 ID 隔离 SNS 贴纸仓库
  function getSnsRoleBucketKey() {
    const cid = (typeof state !== 'undefined' && (state.viewingCharId || state.currentCharId)) || 'default';
    return 'sns_' + cid;
  }

  window.getActiveStickerPage = function () {
    const snsEl = document.getElementById('overlay-sns');
    const hallEl = document.getElementById('overlay-hall');
    if (snsEl && snsEl.classList.contains('open')) return getSnsRoleBucketKey();
    if (hallEl && hallEl.classList.contains('open')) return 'hall';
    return 'chat';
  };

  window.addPresetSticker = function (presetId) {
    const page = window.getActiveStickerPage();
    if (!state.stickers[page]) state.stickers[page] = [];
    const item = {
      id: 'stk_' + Date.now(), type: 'preset', presetId,
      x: 120 + Math.random() * 120, y: 120 + Math.random() * 120,
      size: 86, rotate: Math.round((Math.random() - 0.5) * 20), flip: false,
      bg: '#FBE6DA', border: '#E5956C', text: '今日心动✦'
    };
    state.stickers[page].push(item);
    saveState();
    window.renderAllStickers();
    selectSticker(page, item.id);
  };

  window.handleCustomStickerUpload = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio); h = Math.round(h * ratio);
        }
        const cvs = document.createElement('canvas');
        cvs.width = w; cvs.height = h;
        cvs.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = cvs.toDataURL('image/png');
        const page = window.getActiveStickerPage();
        if (!state.stickers[page]) state.stickers[page] = [];
        const item = { id: 'stk_' + Date.now(), type: 'image', src: dataUrl, x: 140, y: 140, size: 100, rotate: 0, flip: false };
        state.stickers[page].push(item);
        saveState();
        window.renderAllStickers();
        selectSticker(page, item.id);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  window.renderAllStickers = function () {
    const snsKey = getSnsRoleBucketKey();
    const targets = [
      { canvasId: 'canvas-chat', key: 'chat' },
      { canvasId: 'canvas-hall', key: 'hall' },
      { canvasId: 'canvas-sns',  key: snsKey }
    ];

    targets.forEach(({ canvasId, key }) => {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      canvas.innerHTML = '';
      (state.stickers[key] || []).forEach(stk => {
        const el = document.createElement('div');
        el.className = 'sticker-item' + (selectedSticker && selectedSticker.id === stk.id ? ' selected' : '');
        el.style.left = stk.x + 'px';
        el.style.top = stk.y + 'px';
        el.style.width = stk.size + 'px';
        el.style.height = stk.size + 'px';
        el.style.transform = `rotate(${stk.rotate}deg) scaleX(${stk.flip ? -1 : 1})`;

        if (stk.type === 'image') {
          el.innerHTML = `<img src="${stk.src}" class="sticker-white-diecut">`;
        } else {
          const preset = PRESET_STICKERS.find(p => p.id === stk.presetId) || PRESET_STICKERS[0];
          el.innerHTML = preset.render(stk.bg, stk.border, stk.text);
        }

        el.onmousedown = ev => startDragSticker(ev, key, stk.id);
        canvas.appendChild(el);
      });
    });
  };

  // 切换角色打开 SNS 时，立刻刷新成该角色的专属贴纸
  const origRenderSNS = window.renderSNS;
  if (typeof origRenderSNS === 'function') {
    window.renderSNS = function () {
      origRenderSNS.apply(this, arguments);
      window.renderAllStickers();
    };
  }

  // 刷新贴纸面板，让【橘子瓣】立刻出现
  if (typeof renderPresetStickerGrid === 'function') {
    renderPresetStickerGrid();
  }
})();
/* ================= 🎀 SNS自定义背景图(含透明度) & 气泡颜色设置外挂（精准无死循环版） ================= */
(function () {
  function initSnsBgAndBubbleCustomizer() {
    const STORAGE_KEY = 'cyber_sns_visual_customizer_v1';

    const defaultCfg = {
      bgDataUrl: '',
      bgOpacity: 0.35,
      bubbleOtherBg: '#EAE3F8',
      bubbleMeBg: '#FBE6DA'
    };

    function loadCfg() {
      try {
        return Object.assign({}, defaultCfg, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
      } catch (e) {
        return Object.assign({}, defaultCfg);
      }
    }

    function saveCfg(cfg) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
      } catch (e) {
        alert('图片太大啦，浏览器本地存不下，换一张小一点的图片试试哦～');
      }
    }

    // 只更新 CSS 变量和背景图样式，绝不反复增删 DOM
    function applyCfg(cfg) {
      const root = document.documentElement;
      root.style.setProperty('--sns-custom-bg-opacity', String(cfg.bgOpacity));
      root.style.setProperty('--bubble-other-bg', cfg.bubbleOtherBg);
      root.style.setProperty('--bubble-me-bg', cfg.bubbleMeBg);

      const snsOverlay = document.getElementById('overlay-sns');
      if (!snsOverlay) return;

      let bgLayer = document.getElementById('cyber-sns-custom-bg-layer');
      if (!bgLayer) {
        bgLayer = document.createElement('div');
        bgLayer.id = 'cyber-sns-custom-bg-layer';
        snsOverlay.prepend(bgLayer);
      }
      bgLayer.style.backgroundImage = cfg.bgDataUrl ? `url("${cfg.bgDataUrl}")` : 'none';
    }

    // 自动压缩上传的背景图
    function compressImageFile(file, callback) {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const maxW = 1280;
          let w = img.width;
          let h = img.height;
          if (w > maxW) {
            h = Math.round((h * maxW) / w);
            w = maxW;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          callback(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    // 精准注入到设置抽屉的 #tuner-params 底部
    function injectSettingsPanel() {
      const tunerParams = document.getElementById('tuner-params');
      if (!tunerParams || document.getElementById('cyber-visual-customizer-panel')) return;

      const cfg = loadCfg();
      const box = document.createElement('div');
      box.id = 'cyber-visual-customizer-panel';
      box.className = 'cyber-setting-addon-card';
      box.innerHTML = `
        <div class="cyber-setting-addon-title">✨ SNS 背景与气泡个性化</div>

        <div class="cyber-setting-row">
          <span>🖼️ SNS 自定义背景图</span>
          <div style="display:flex;gap:6px;align-items:center;">
            <label class="cyber-mini-btn">
              上传图片
              <input id="cyber-sns-bg-file" type="file" accept="image/*" style="display:none;" />
            </label>
            <button type="button" id="cyber-sns-bg-clear" class="cyber-mini-btn">清除</button>
          </div>
        </div>

        <div class="cyber-setting-row">
          <span>🌫️ 背景透明度：<b id="cyber-sns-bg-op-val">${Math.round(cfg.bgOpacity * 100)}%</b></span>
          <input id="cyber-sns-bg-op" type="range" min="0.05" max="1" step="0.05" value="${cfg.bgOpacity}" style="width:120px;" />
        </div>

        <div class="cyber-setting-row">
          <span>💬 对方气泡颜色</span>
          <input id="cyber-bubble-other-color" type="color" value="${cfg.bubbleOtherBg}" style="width:40px;height:24px;border:none;background:none;cursor:pointer;" />
        </div>

        <div class="cyber-setting-row">
          <span>🩷 我的气泡颜色</span>
          <input id="cyber-bubble-me-color" type="color" value="${cfg.bubbleMeBg}" style="width:40px;height:24px;border:none;background:none;cursor:pointer;" />
        </div>
      `;

      tunerParams.appendChild(box);

      box.querySelector('#cyber-sns-bg-file').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImageFile(file, function (dataUrl) {
          const latest = loadCfg();
          latest.bgDataUrl = dataUrl;
          saveCfg(latest);
          applyCfg(latest);
        });
      });

      box.querySelector('#cyber-sns-bg-clear').addEventListener('click', function () {
        const latest = loadCfg();
        latest.bgDataUrl = '';
        saveCfg(latest);
        applyCfg(latest);
      });

      box.querySelector('#cyber-sns-bg-op').addEventListener('input', function (e) {
        const val = parseFloat(e.target.value);
        box.querySelector('#cyber-sns-bg-op-val').textContent = Math.round(val * 100) + '%';
        const latest = loadCfg();
        latest.bgOpacity = val;
        saveCfg(latest);
        applyCfg(latest);
      });

      box.querySelector('#cyber-bubble-other-color').addEventListener('input', function (e) {
        const latest = loadCfg();
        latest.bubbleOtherBg = e.target.value;
        saveCfg(latest);
        applyCfg(latest);
      });

      box.querySelector('#cyber-bubble-me-color').addEventListener('input', function (e) {
        const latest = loadCfg();
        latest.bubbleMeBg = e.target.value;
        saveCfg(latest);
        applyCfg(latest);
      });
    }

    // 初始化应用一次
    applyCfg(loadCfg());
    injectSettingsPanel();

    // 只监听 #tuner-params（切换预设重绘时补回面板），绝不监听 body，彻底杜绝死循环！
    const tunerParams = document.getElementById('tuner-params');
    if (tunerParams) {
      new MutationObserver(function () {
        if (!document.getElementById('cyber-visual-customizer-panel')) {
          injectSettingsPanel();
        }
      }).observe(tunerParams, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSnsBgAndBubbleCustomizer);
  } else {
    initSnsBgAndBubbleCustomizer();
  }
})();
/* ================= 🫐 新增【蓝莓酱】白边手账贴纸 ================= */
(function () {
  if (typeof PRESET_STICKERS !== 'undefined' && !PRESET_STICKERS.some(s => s.id === 'blueberry_jam')) {
    PRESET_STICKERS.push({
      id: 'blueberry_jam',
      name: '蓝莓酱',
      render: () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <g class="sticker-white-diecut">
          <!-- 玻璃罐身 -->
          <rect x="24" y="34" width="52" height="54" rx="14" fill="#F4F0FA" stroke="#5E4D8C" stroke-width="2.5"/>
          <!-- 罐内浓稠蓝莓果酱 -->
          <path d="M26.5 48 Q38 45 50 48 T73.5 48 V74 A11.5 11.5 0 0 1 62 85.5 H38 A11.5 11.5 0 0 1 26.5 74 Z" fill="#7866B8"/>
          <!-- 果酱里的蓝莓果粒高光 -->
          <circle cx="37" cy="76" r="4" fill="#53428E" opacity="0.65"/>
          <circle cx="62" cy="74" r="4.5" fill="#53428E" opacity="0.65"/>
          <circle cx="48" cy="80" r="3.5" fill="#53428E" opacity="0.55"/>
          <!-- 复古手账小标签 -->
          <rect x="33" y="54" width="34" height="20" rx="4" fill="#FFFDF8" stroke="#9B89CC" stroke-width="1.5"/>
          <!-- 标签上的迷你蓝莓图案 -->
          <circle cx="50" cy="64" r="5.5" fill="#6E5CB0"/>
          <path d="M47 59 L48.5 56.5 L50 58.5 L51.5 56.5 L53 59 Z" fill="#46377A"/>
          <circle cx="48.2" cy="62.2" r="1.3" fill="#DCD4F7"/>
          <!-- 玻璃罐左侧高光条 -->
          <path d="M30 42 V74" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
          <!-- 复古碎花/波点布艺瓶盖 -->
          <path d="M21 24 Q50 18 79 24 L82 35 Q66 39 50 36 Q34 39 18 35 Z" fill="#B5A4E3" stroke="#5E4D8C" stroke-width="2.3" stroke-linejoin="round"/>
          <circle cx="32" cy="28" r="1.8" fill="#FFF"/>
          <circle cx="50" cy="26" r="1.8" fill="#FFF"/>
          <circle cx="68" cy="28" r="1.8" fill="#FFF"/>
          <!-- 瓶口小麻绳蝴蝶结 -->
          <path d="M23 35 Q50 38 77 35" stroke="#DF9B6D" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <path d="M50 36 L43 42 M50 36 L57 42" stroke="#DF9B6D" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </svg>`
    });
  }

  if (typeof renderPresetStickerGrid === 'function') {
    renderPresetStickerGrid();
  }
})();
/* ================= 📱 手机端触控拖拽（贴纸 + 裁剪框）& 细节修复补丁 ================= */
(function () {
  // 1. 手机端默认自动收起左侧聊天记录栏，把屏幕留给聊天窗口
  if (window.innerWidth <= 768) {
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        const sb = document.getElementById('chatSidebar');
        if (sb && !sb.classList.contains('collapsed')) {
          sb.classList.add('collapsed');
          if (typeof state !== 'undefined') state.sidebarOpen = false;
        }
      }, 100);
    });
  }

  // 2. 统一鼠标 & 手机手指坐标提取器
  function getClientXY(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }

  // 3. 重写贴纸拖拽：同时支持电脑鼠标 + 手机单指拖动
  window.startDragSticker = function (ev, page, id) {
    if (ev.cancelable) ev.preventDefault();
    ev.stopPropagation();
    selectSticker(page, id);
    const stk = (state.stickers[page] || []).find(s => s.id === id);
    if (!stk) return;
    const start = getClientXY(ev);
    const startX = start.x - stk.x, startY = start.y - stk.y;

    const onMove = m => {
      if (m.cancelable) m.preventDefault();
      const pt = getClientXY(m);
      stk.x = pt.x - startX;
      stk.y = pt.y - startY;
      window.renderAllStickers();
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      saveState();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  };

  // 让 renderAllStickers 同时绑定 onmousedown 和 ontouchstart
  const prevRenderStickers = window.renderAllStickers;
  window.renderAllStickers = function () {
    prevRenderStickers.apply(this, arguments);
    ['canvas-chat', 'canvas-hall', 'canvas-sns'].forEach(cid => {
      const canvas = document.getElementById(cid);
      if (!canvas) return;
      canvas.querySelectorAll('.sticker-item').forEach(el => {
        if (el.onmousedown && !el.ontouchstart) {
          el.ontouchstart = el.onmousedown;
        }
      });
    });
  };

  // 4. 给拍立得裁剪框补充手机端触控拖动与缩放
  const box = document.getElementById('cropBox');
  const handle = document.getElementById('cropHandle');
  if (box && handle) {
    box.addEventListener('touchstart', e => {
      if (e.target === handle) return;
      if (e.cancelable) e.preventDefault();
      const st = getClientXY(e);
      const sx = st.x - cropRect.x, sy = st.y - cropRect.y;
      const mv = m => {
        if (m.cancelable) m.preventDefault();
        const pt = getClientXY(m);
        cropRect.x = pt.x - sx; cropRect.y = pt.y - sy;
        updateCropBoxDOM();
      };
      const up = () => { window.removeEventListener('touchmove', mv); window.removeEventListener('touchend', up); };
      window.addEventListener('touchmove', mv, { passive: false });
      window.addEventListener('touchend', up);
    }, { passive: false });

    handle.addEventListener('touchstart', e => {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      const st = getClientXY(e);
      const sw = cropRect.w, sh = cropRect.h;
      const mv = m => {
        if (m.cancelable) m.preventDefault();
        const pt = getClientXY(m);
        cropRect.w = Math.max(40, sw + (pt.x - st.x));
        cropRect.h = edRatio ? cropRect.w / edRatio : Math.max(40, sh + (pt.y - st.y));
        updateCropBoxDOM();
      };
      const up = () => { window.removeEventListener('touchmove', mv); window.removeEventListener('touchend', up); };
      window.addEventListener('touchmove', mv, { passive: false });
      window.addEventListener('touchend', up);
    }, { passive: false });
  }
})();
/* ================= 🔌 API 供应商强化补丁：一键拉取模型 + Key自动净化防报错 ================= */
(function () {
  // 1. 强力净化 API Key 和 URL（彻底消灭 non ISO-8859-1 报错）
  function sanitizeAscii(str) {
    return String(str || '').replace(/[^\x21-\x7E]/g, '').trim();
  }

  // 2. 拦截原生 fetch，自动清洗 Authorization 请求头并给出友好中文提示
  const origFetch = window.fetch;
  window.fetch = async function (resource, config) {
    if (config && config.headers && config.headers.Authorization) {
      const rawAuth = String(config.headers.Authorization);
      const tokenPart = rawAuth.replace(/^Bearer\s+/i, '');
      const cleanToken = sanitizeAscii(tokenPart);
      if (!cleanToken) {
        throw new Error('API Key 格式不对哦！里面可能只包含中文或空格，请重新复制纯英文 sk- 开头的密钥~');
      }
      config.headers.Authorization = 'Bearer ' + cleanToken;
    }
    return origFetch.call(this, resource, config);
  };

  // 3. 自动推导 /v1/models 接口地址
  function getModelsEndpoint(chatUrl) {
    const clean = sanitizeAscii(chatUrl);
    if (!clean) return '';
    if (clean.endsWith('/chat/completions')) {
      return clean.replace(/\/chat\/completions$/, '/models');
    }
    if (clean.endsWith('/v1')) return clean + '/models';
    return clean.replace(/\/+$/, '') + '/v1/models';
  }

  // 4. 一键拉取模型列表
  window.fetchProviderModels = async function (idx, btnEl) {
    const p = state.providers[idx];
    if (!p) return;
    const cleanUrl = sanitizeAscii(p.url);
    const cleanKey = sanitizeAscii(p.key);

    if (!cleanUrl) return alert('请先填写 API URL（例如 https://api.openai.com/v1/chat/completions）哦~');
    if (!cleanKey) return alert('请先填写纯英文的 API Key（不能包含中文或空格）哦~');

    // 顺便帮用户把框里的脏字符洗干净保存
    p.url = cleanUrl;
    p.key = cleanKey;
    saveState();

    const modelsUrl = getModelsEndpoint(cleanUrl);
    const oldText = btnEl.textContent;
    btnEl.textContent = '⏳ 拉取中...';
    btnEl.disabled = true;

    try {
      const res = await origFetch(modelsUrl, {
        method: 'GET',
        headers: { 'Authorization': 'Bearer ' + cleanKey }
      });
      if (!res.ok) {
        const errTxt = await res.text();
        throw new Error(`HTTP ${res.status}: ${errTxt.slice(0, 120)}`);
      }
      const data = await res.json();
      const list = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
      const modelIds = list.map(m => m.id || m).filter(Boolean).sort();

      if (!modelIds.length) {
        alert('接口连接成功，但没有返回可用模型列表，你可以继续手动输入模型名~');
      } else {
        p._fetchedModels = modelIds;
        if (!modelIds.includes(p.model)) p.model = modelIds[0];
        saveState();
        window.renderProviders();
        if (typeof renderChatHeader === 'function') renderChatHeader();
        showSaveToast(`✨ 成功抓到 ${modelIds.length} 个模型！`);
      }
    } catch (err) {
      alert('拉取模型失败啦 (´；ω；`)\n原因：' + err.message + '\n\n提示：部分中转站不支持 /models 接口，直接在下方输入框手动填模型名也能正常聊天哦！');
    } finally {
      btnEl.textContent = oldText;
      btnEl.disabled = false;
    }
  };

  // 5. 升级 API 供应商面板渲染（支持自定义名字 + 一键拉取 + 下拉选择模型）
  window.renderProviders = function () {
    const container = document.getElementById('tuner-api');
    if (!container) return;

    container.innerHTML = `
      <div class="drawer-header-simple">
        <span class="sub-hint">点击卡片启用对应 API</span>
        <button class="btn btn-orange btn-sm" onclick="addApiProvider()">+ 新增配置</button>
      </div>
      ${state.providers.map((p, i) => {
        const isDemo = p.id === 'p_demo';
        const models = Array.isArray(p._fetchedModels) ? p._fetchedModels : [];
        return `
        <div class="provider-card ${p.id === state.activeProviderId ? 'active-provider' : ''}" onclick="state.activeProviderId='${p.id}';saveState();window.renderProviders();renderChatHeader()">
          <div class="drawer-header-simple" style="gap:6px;">
            <input class="text-input-sm" style="font-weight:800;padding:4px 8px;" value="${escapeHtml(p.name)}" placeholder="配置备注名" onclick="event.stopPropagation()" oninput="state.providers[${i}].name=this.value;saveState()">
            ${state.providers.length > 1 ? `<button class="icon-tiny-btn" title="删除此配置" onclick="event.stopPropagation();state.providers.splice(${i},1);saveState();window.renderProviders()">✕</button>` : ''}
          </div>
          ${isDemo ? `<div class="sub-hint" style="padding:4px 2px;">无需联网和 Key，适合测试排版与贴纸功能~</div>` : `
            <input class="text-input-sm" value="${escapeHtml(p.url)}" placeholder="接口地址 (如 https://.../v1/chat/completions)" onclick="event.stopPropagation()" oninput="state.providers[${i}].url=this.value.trim();saveState()">
            <input class="text-input-sm" type="password" value="${escapeHtml(p.key)}" placeholder="粘贴 API Key (纯英文 sk-...)" onclick="event.stopPropagation()" oninput="state.providers[${i}].key=this.value.replace(/[^\\x21-\\x7E]/g,'');saveState();renderChatHeader()">
            
            <div style="display:flex;gap:6px;align-items:center;" onclick="event.stopPropagation()">
              <input class="text-input-sm" style="flex:1;" value="${escapeHtml(p.model)}" placeholder="模型名 (可手填或点右侧拉取)" oninput="state.providers[${i}].model=this.value.trim();saveState();renderChatHeader()">
              <button type="button" class="btn btn-purple btn-sm" onclick="fetchProviderModels(${i}, this)">🔄 拉取模型</button>
            </div>

            ${models.length ? `
              <select class="text-input-sm" style="cursor:pointer;font-weight:600;" onclick="event.stopPropagation()" onchange="state.providers[${i}].model=this.value;saveState();window.renderProviders();renderChatHeader()">
                ${models.map(m => `<option value="${escapeHtml(m)}" ${m === p.model ? 'selected' : ''}>🤖 ${escapeHtml(m)}</option>`).join('')}
              </select>
            ` : ''}
          `}
        </div>
      `;}).join('')}`;
  };

  // 立即刷新一次当前面板
  if (document.getElementById('tuner-api')) {
    window.renderProviders();
  }
})();
/* ================= 📱 手机端贴纸触控拖拽兼容桥梁（粘贴到 app.js 最末尾） ================= */
(function enableMobileStickerTouch() {
  let draggingSticker = null;

  function forwardTouchAsMouse(touchEvent, mouseType) {
    const touch = touchEvent.changedTouches[0];
    if (!touch) return;
    const simulatedEvent = new MouseEvent(mouseType, {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: touch.clientX,
      clientY: touch.clientY,
      screenX: touch.screenX,
      screenY: touch.screenY,
      button: 0,
      buttons: mouseType === 'mouseup' ? 0 : 1
    });
    touch.target.dispatchEvent(simulatedEvent);
  }

  // 1. 手指按住贴纸（或裁剪框）时
  document.addEventListener('touchstart', function (e) {
    const target = e.target.closest('.sticker-item, #cropBox, #cropHandle');
    if (!target) return;
    draggingSticker = target;
    forwardTouchAsMouse(e, 'mousedown');
  }, { passive: false });

  // 2. 手指拖动贴纸时（阻止网页跟着滚动，丝滑跟随手指！）
  document.addEventListener('touchmove', function (e) {
    if (!draggingSticker) return;
    e.preventDefault(); 
    forwardTouchAsMouse(e, 'mousemove');
  }, { passive: false });

  // 3. 手指松开时
  document.addEventListener('touchend', function (e) {
    if (!draggingSticker) return;
    forwardTouchAsMouse(e, 'mouseup');
    draggingSticker = null;
  }, { passive: false });

  document.addEventListener('touchcancel', function (e) {
    if (!draggingSticker) return;
    forwardTouchAsMouse(e, 'mouseup');
    draggingSticker = null;
  }, { passive: false });
})();
/* ================= 📱 手机端贴纸触控拖拽增强版（替换掉 app.js 最末尾旧的那段） ================= */
(function enableMobileStickerTouchV2() {
  let draggingSticker = null;

  function forwardTouchAsMouse(touchEvent, mouseType) {
    const touch = touchEvent.changedTouches[0] || touchEvent.touches[0];
    if (!touch) return;
    const targetEl = draggingSticker || touch.target;
    const simulatedEvent = new MouseEvent(mouseType, {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: touch.clientX,
      clientY: touch.clientY,
      screenX: touch.screenX,
      screenY: touch.screenY,
      button: 0,
      buttons: mouseType === 'mouseup' ? 0 : 1
    });
    targetEl.dispatchEvent(simulatedEvent);
  }

  // 1. 手指刚碰到贴纸的一瞬间：立刻掐断浏览器默认长按/模拟鼠标，只听咱们的话！
  window.addEventListener('touchstart', function (e) {
    const target = e.target.closest('.sticker-item, #cropBox, #cropHandle');
    if (!target) return;
    if (e.cancelable) e.preventDefault(); // 关键！防止浏览器补发假 mousedown 打架
    draggingSticker = target;
    forwardTouchAsMouse(e, 'mousedown');
  }, { passive: false, capture: true });

  // 2. 手指在屏幕任何地方滑动（哪怕滑出贴纸范围）都死死锁住目标！
  window.addEventListener('touchmove', function (e) {
    if (!draggingSticker) return;
    if (e.cancelable) e.preventDefault();
    forwardTouchAsMouse(e, 'mousemove');
  }, { passive: false, capture: true });

  // 3. 手指抬起或被打断时干净收尾
  function endTouch(e) {
    if (!draggingSticker) return;
    forwardTouchAsMouse(e, 'mouseup');
    draggingSticker = null;
  }
  window.addEventListener('touchend', endTouch, { passive: false, capture: true });
  window.addEventListener('touchcancel', endTouch, { passive: false, capture: true });
})();

