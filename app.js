/* ================= 1. IndexedDB 大容量永久存储引擎 ================= */
const DB_NAME = 'CitrusBlueberryDB_v4', STORE_NAME = 'appState';
let dbInstance = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) return resolve(dbInstance);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = e => { if (!e.target.result.objectStoreNames.contains(STORE_NAME)) e.target.result.createObjectStore(STORE_NAME); };
    req.onsuccess = e => { dbInstance = e.target.result; resolve(dbInstance); };
    req.onerror = e => reject(e.target.error);
  });
}
async function idbGet(key) {
  const db = await openDB();
  return new Promise((res, rej) => { const r = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function idbSet(key, val) {
  const db = await openDB();
  return new Promise((res, rej) => { const r = db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(val, key); r.onsuccess = () => res(); r.onerror = () => rej(r.error); });
}

/* ================= 2. 精致白边手账贴纸库 ================= */
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));

const PRESET_STICKERS = [
  {
    id: 'orange', name: '小橘子',
    render: () => {
      const u = 'g' + Math.random().toString(36).slice(2, 7);
      return `<svg viewBox="0 0 100 100"><defs>
        <radialGradient id="${u}o" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#FFD09B"/><stop offset="45%" stop-color="#F79454"/><stop offset="100%" stop-color="#D9682B"/></radialGradient>
        <linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9BE07B"/><stop offset="100%" stop-color="#4D913C"/></linearGradient>
      </defs><g class="sticker-white-diecut">
        <path d="M49 26 Q51 14 58 10" stroke="#7A4E2D" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M51 22 Q70 8 81 18 Q68 30 51 23 Z" fill="url(#${u}l)" stroke="#3E7530" stroke-width="1.8"/>
        <path d="M54 21 Q66 16 74 18" stroke="#C5F2A7" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="57" r="31" fill="url(#${u}o)" stroke="#B8531E" stroke-width="2.2"/>
        <path d="M26 68 A30 30 0 0 0 77 65 A28 24 0 0 1 26 68 Z" fill="#C44E1A" opacity="0.22"/>
        <ellipse cx="37" cy="42" rx="10" ry="5.5" transform="rotate(-28 37 42)" fill="#FFF2E2" opacity="0.85"/>
        <circle cx="29" cy="51" r="2.3" fill="#FFF7EE" opacity="0.9"/>
        <circle cx="43" cy="24" r="6.5" fill="#FFFDF7" stroke="#E5B97E" stroke-width="1.2"/>
        <circle cx="43" cy="24" r="2.2" fill="#FFB84D"/>
        <path d="M77 36 L79 41 L84 43 L79 45 L77 50 L75 45 L70 43 L75 41 Z" fill="#FFF6C9" stroke="#E5956C" stroke-width="0.8"/>
      </g></svg>`;
    }
  },
  {
    id: 'orange_slice', name: '橘子瓣',
    render: () => {
      const u = 'g' + Math.random().toString(36).slice(2, 7);
      return `<svg viewBox="0 0 100 100"><defs>
        <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFBB6E"/><stop offset="100%" stop-color="#F27A35"/></linearGradient>
      </defs><g class="sticker-white-diecut">
        <g transform="rotate(-10 50 54)">
          <path d="M12 42 C16 80,84 80,88 42 Z" fill="#EA7B39" stroke="#B8521E" stroke-width="2.2"/>
          <path d="M17 43 C21 73,79 73,83 43 Z" fill="#FFF7EB"/>
          <path d="M22 45 L42 45 L28 60 C24 55,22 50,22 45 Z" fill="url(#${u}s)"/>
          <path d="M45 45 L49 66 C40 66,34 64,31 61 Z" fill="url(#${u}s)"/>
          <path d="M51 45 L69 61 C65 64,59 66,51 66 Z" fill="url(#${u}s)"/>
          <path d="M55 45 L78 45 C78 50,76 55,72 60 Z" fill="url(#${u}s)"/>
          <ellipse cx="34" cy="52" rx="4" ry="1.8" transform="rotate(-25 34 52)" fill="#FFF4E0" opacity="0.8"/>
          <ellipse cx="64" cy="53" rx="4.5" ry="1.8" transform="rotate(20 64 53)" fill="#FFF4E0" opacity="0.75"/>
        </g>
        <path d="M22 25 L24 29 L28 31 L24 33 L22 37 L20 33 L16 31 L20 29 Z" fill="#FFE6A3" stroke="#E5956C" stroke-width="0.8"/>
      </g></svg>`;
    }
  },
  {
    id: 'blueberry', name: '小蓝莓',
    render: () => {
      const u = 'g' + Math.random().toString(36).slice(2, 7);
      return `<svg viewBox="0 0 100 100"><defs>
        <radialGradient id="${u}b1" cx="35%" cy="32%" r="70%"><stop offset="0%" stop-color="#B9AEF2"/><stop offset="50%" stop-color="#7566B8"/><stop offset="100%" stop-color="#45387D"/></radialGradient>
        <radialGradient id="${u}b2" cx="35%" cy="32%" r="70%"><stop offset="0%" stop-color="#9E90DE"/><stop offset="55%" stop-color="#5F509E"/><stop offset="100%" stop-color="#372B69"/></radialGradient>
      </defs><g class="sticker-white-diecut">
        <path d="M54 29 Q66 13 80 20 Q70 33 54 30 Z" fill="#7CC468" stroke="#457D36" stroke-width="1.8"/>
        <path d="M24 34 Q14 20 28 16 Q36 26 27 36 Z" fill="#90D47C" stroke="#457D36" stroke-width="1.6"/>
        <circle cx="64" cy="46" r="21" fill="url(#${u}b2)" stroke="#382C6B" stroke-width="2"/>
        <circle cx="38" cy="60" r="25" fill="url(#${u}b1)" stroke="#3E3273" stroke-width="2.2"/>
        <circle cx="67" cy="68" r="14" fill="url(#${u}b2)" stroke="#382C6B" stroke-width="1.8"/>
        <path d="M29 37 L33 30 L38 35 L43 30 L47 37 Z" fill="#46397D" stroke="#2F245C" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M58 26 L62 21 L65 25 L69 21 L72 26 Z" fill="#3B2F6B"/>
        <ellipse cx="29" cy="50" rx="7.5" ry="4" transform="rotate(-30 29 50)" fill="#E6E0FF" opacity="0.85"/>
        <circle cx="24" cy="59" r="2" fill="#F2EEFF" opacity="0.9"/>
        <ellipse cx="62" cy="63" rx="4" ry="2.2" transform="rotate(-25 62 63)" fill="#D8CFF7" opacity="0.75"/>
      </g></svg>`;
    }
  },
  {
    id: 'blueberry_jam', name: '蓝莓酱',
    render: () => {
      const u = 'g' + Math.random().toString(36).slice(2, 7);
      return `<svg viewBox="0 0 100 100"><defs>
        <linearGradient id="${u}j" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8C7AD1"/><stop offset="100%" stop-color="#534294"/></linearGradient>
      </defs><g class="sticker-white-diecut">
        <rect x="24" y="33" width="52" height="55" rx="14" fill="#F6F2FC" stroke="#534282" stroke-width="2.3"/>
        <path d="M27 47 Q50 43 73 47 V74 A11 11 0 0 1 62 85 H38 A11 11 0 0 1 27 74 Z" fill="url(#${u}j)"/>
        <circle cx="38" cy="76" r="4" fill="#3E2F73" opacity="0.6"/>
        <circle cx="62" cy="74" r="3.5" fill="#3E2F73" opacity="0.55"/>
        <rect x="33" y="52" width="34" height="22" rx="4" fill="#FFFDF8" stroke="#9B89CC" stroke-width="1.5"/>
        <circle cx="50" cy="61" r="5" fill="#6F5DB5"/>
        <path d="M47 56 L50 53 L53 56" stroke="#4D8C3E" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <line x1="40" y1="69" x2="60" y2="69" stroke="#C5B8E8" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M20 22 Q50 15 80 22 L84 35 Q68 40 50 37 Q32 40 16 35 Z" fill="#EADFF8" stroke="#534282" stroke-width="2.2"/>
        <path d="M25 22 L25 35 M35 20 L35 37 M45 19 L45 37 M55 19 L55 37 M65 20 L65 37 M75 22 L75 35" stroke="#C5B2E8" stroke-width="1.5" opacity="0.7"/>
        <path d="M22 36 Q50 40 78 36" stroke="#E59165" stroke-width="3" fill="none"/>
        <path d="M50 37 L42 32 L42 42 Z M50 37 L58 32 L58 42 Z" fill="#F2945B" stroke="#B85C2A" stroke-width="1.2" stroke-linejoin="round"/>
        <circle cx="50" cy="37" r="2.8" fill="#FBE6DA" stroke="#B85C2A" stroke-width="1.2"/>
        <line x1="30" y1="45" x2="30" y2="66" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      </g></svg>`;
    }
  },
  {
    id: 'bubble', name: '手账气泡', hasColor: true, hasText: true,
    render: (bg = '#FBE6DA', border = '#E5956C', text = '今日心动✦') => `<svg viewBox="0 0 140 92"><g class="sticker-white-diecut">
      <path d="M18 14 H122 A12 12 0 0 1 134 26 V56 A12 12 0 0 1 122 68 H46 L28 82 L32 68 H18 A12 12 0 0 1 6 56 V26 A12 12 0 0 1 18 14 Z" fill="${bg}" stroke="${border}" stroke-width="2.8"/>
      <rect x="11" y="19" width="118" height="44" rx="8" fill="none" stroke="${border}" stroke-width="1.1" stroke-dasharray="3,3" opacity="0.55"/>
      <path d="M122 10 L124 14 L128 16 L124 18 L122 22 L120 18 L116 16 L120 14 Z" fill="#FFFDF8" stroke="${border}" stroke-width="1"/>
      <text x="70" y="46" text-anchor="middle" font-size="13.5" font-weight="800" fill="#3A3248">${escapeHtml(text)}</text>
    </g></svg>`
  },
  {
    id: 'tape', name: '和纸胶带', hasColor: true,
    render: (bg = '#EAE3F8', border = '#8A79B8') => `<svg viewBox="0 0 140 54"><g class="sticker-white-diecut">
      <polygon points="8,11 132,11 127,21 134,31 128,43 6,43 12,31 5,21" fill="${bg}" stroke="${border}" stroke-width="2" opacity="0.94"/>
      <line x1="16" y1="16" x2="124" y2="16" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
      <line x1="18" y1="27" x2="122" y2="27" stroke="${border}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.65"/>
      <circle cx="28" cy="21" r="2" fill="${border}" opacity="0.45"/><circle cx="54" cy="34" r="2" fill="${border}" opacity="0.45"/>
      <circle cx="84" cy="21" r="2" fill="${border}" opacity="0.45"/><circle cx="110" cy="34" r="2" fill="${border}" opacity="0.45"/>
    </g></svg>`
  },
  {
    id: 'star', name: '复古星芒', hasColor: true,
    render: (bg = '#EAE3F8', border = '#8A79B8') => `<svg viewBox="0 0 100 100"><g class="sticker-white-diecut">
      <path d="M46 10 L55 39 L84 48 L55 57 L46 86 L37 57 L8 48 L37 39 Z" fill="${bg}" stroke="${border}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 18 L51 41 L74 48 L51 55 L46 78 L41 55 L18 48 L41 41 Z" fill="#FFFFFF" opacity="0.38"/>
      <path d="M78 16 L81 24 L89 27 L81 30 L78 38 L75 30 L67 27 L75 24 Z" fill="${bg}" stroke="${border}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="22" cy="76" r="4" fill="${bg}" stroke="${border}" stroke-width="1.6"/>
      <circle cx="76" cy="72" r="2.6" fill="#FFFFFF" stroke="${border}" stroke-width="1.3"/>
    </g></svg>`
  },
  {
    id: 'ribbon', name: '甜心蝴蝶结', hasColor: true,
    render: (bg = '#FBE6DA', border = '#E5956C') => `<svg viewBox="0 0 100 90"><g class="sticker-white-diecut">
      <path d="M45 44 L22 76 L35 72 L47 52 Z" fill="${bg}" stroke="${border}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M55 44 L78 76 L65 72 L53 52 Z" fill="${bg}" stroke="${border}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M47 42 C24 14,8 26,12 46 C15 62,34 54,47 45 Z" fill="${bg}" stroke="${border}" stroke-width="2.4"/>
      <path d="M53 42 C76 14,92 26,88 46 C85 62,66 54,53 45 Z" fill="${bg}" stroke="${border}" stroke-width="2.4"/>
      <path d="M22 36 Q32 32 40 40" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M78 36 Q68 32 60 40" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <rect x="43" y="34" width="14" height="16" rx="6" fill="${bg}" stroke="${border}" stroke-width="2.3"/>
      <circle cx="50" cy="42" r="3" fill="#FFFFFF" opacity="0.8"/>
    </g></svg>`
  },
  {
    id: 'stamp', name: '复古邮票', hasColor: true,
    render: (bg = '#EAE3F8', border = '#8A79B8') => `<svg viewBox="0 0 100 110"><g class="sticker-white-diecut">
      <path d="M16 12 Q20 17 25 12 Q30 17 35 12 Q40 17 45 12 Q50 17 55 12 Q60 17 65 12 Q70 17 75 12 Q80 17 84 12 L84 96 Q80 91 75 96 Q70 91 65 96 Q60 91 55 96 Q50 91 45 96 Q40 91 35 96 Q30 91 25 96 Q20 91 16 96 Z" fill="#FFFDF8" stroke="${border}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="23" y="21" width="54" height="66" rx="4" fill="${bg}" stroke="${border}" stroke-width="1.6"/>
      <path d="M50 66 C34 54,32 39,41 35 C46 33,50 38,50 40 C50 38,54 33,59 35 C68 39,66 54,50 66 Z" fill="#FFFDF8" stroke="${border}" stroke-width="1.8"/>
      <text x="50" y="81" text-anchor="middle" font-size="8.5" font-weight="800" fill="${border}">LOVE LETTER</text>
    </g></svg>`
  }
];

const BUBBLE_PRESETS = [
  { name: '🍊 柑橘初恋', meBg: '#FBE6DA', meText: '#3A3248', otherBg: '#FFF4EC', otherText: '#3A3248' },
  { name: '🫐 蓝莓夜曲', meBg: '#EAE3F8', meText: '#3A3248', otherBg: '#2F2846', otherText: '#F3EEFA' },
  { name: '🍓 草莓牛奶', meBg: '#FFE3EC', meText: '#4A2B36', otherBg: '#FFF5F8', otherText: '#4A2B36' },
  { name: '🍵 抹茶手账', meBg: '#E3F1DF', meText: '#2D3D2B', otherBg: '#F4F8F0', otherText: '#2D3D2B' },
  { name: '🌙 暮色星空', meBg: '#3D315B', meText: '#F5EEFF', otherBg: '#241E36', otherText: '#E2D6F9' }
];

/* ================= 3. 默认全局状态 ================= */
const DEFAULT_STATE = {
  theme: 'light',
  accentMode: 'purple',
  sidebarOpen: true,
  currentCharId: 'char_orange',
  editingCharId: 'char_orange',
  currentSessionId: 'sess_1',
  userProfile: { name: '小手账er', avatar: '', persona: '' },
  globalLorebook: [
    { id: 'glb_1', title: '手账宇宙基调', keys: '', alwaysActive: true, enabled: true, content: '整体对话保持90年代复古日系乙女漫画的温柔浪漫质感，注重细节描写与情绪拉扯。' }
  ],
  chars: [
    {
      id: 'char_orange', name: '橘子汽水', handle: '@citrus_soda_98', tag: '元气夏末 · 柑橘系幼驯染', accent: 'orange',
      avatar: '', portrait: '', banner: '',
      persona: '你是温柔开朗又带点小傲娇的青梅竹马“橘子汽水”，喜欢在黄昏的天台分享一罐冰镇橘子汽水，说话带着90年代日乙的复古浪漫感。',
      greeting: '“呐，今天的晚霞和橘子汽水一样甜哦？*把冰镇易拉罐轻轻贴在你脸颊上* 怎么还在发呆呀，笨蛋。”',
      bonds: ['好感度：Lv.4 心动冒泡', '纪念日：08/19 天台夏夜', '专属暗号：半糖去冰'],
      lorebook: [{ id: 'lb_1', title: '天台秘密基地', keys: '天台, 汽水', alwaysActive: false, enabled: true, content: '天台是你们高二夏天的秘密基地，栏杆上刻着两个人的缩写。' }],
      album: ['', '', '']
    },
    {
      id: 'char_blueberry', name: '蓝莓夜曲', handle: '@blueberry_nocturne', tag: '清冷宿命 · 蓝莓系学长', accent: 'purple',
      avatar: '', portrait: '', banner: '',
      persona: '你是优雅神秘、略带慵懒疏离感的音乐社学长“蓝莓夜曲”，喜欢在雨夜弹奏肖邦，只对你展露温柔。',
      greeting: '“雨声太大了……*合上琴盖，抬头看向站在门廊下的你* 不过如果是你的话，随时都可以进来躲雨。”',
      bonds: ['好感度：Lv.5 秘密共犯', '纪念日：11/03 琴房初雪', '专属暗号：降B小调'],
      lorebook: [{ id: 'lb_2', title: '旧琴房约定', keys: '琴房, 肖邦', alwaysActive: false, enabled: true, content: '旧音乐教室的钢琴有一个琴键略微走音，却只为你弹奏。' }],
      album: ['', '', '']
    }
  ],
  sessions: [
    { id: 'sess_1', charId: 'char_orange', title: '夕阳下的天台约定', messages: [{ role: 'assistant', content: '“呐，今天的晚霞和橘子汽水一样甜哦？*把冰镇易拉罐轻轻贴在你脸颊上* 怎么还在发呆呀，笨蛋。”' }] }
  ],
  params: { temperature: 0.85, top_p: 0.9, max_tokens: 1024, contextLimit: 20, stream: true, systemPrefix: '' },
  regexRules: [{ id: 'rx_1', name: '动作斜体高亮', pattern: '\\*([^*]+)\\*', replacement: '<span class="rp-action">*$1*</span>', enabled: true }],
  providers: [{ id: 'pv_1', name: 'OpenAI 兼容节点', baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini', modelsCache: [] }],
  activeProviderId: 'pv_1',
  stickers: { chat: [], hall: [], sns: [], worldbook: [] },
  customStickers: [],
  backgrounds: {
    outer: { url: '', opacity: 0.4 },
    chat: { url: '', opacity: 0.35 },
    snsOuter: { url: '', opacity: 0.35 },
    snsInner: { url: '', opacity: 0.35 }
  },
  bubbleStyle: { meBg: '', meText: '', otherBg: '', otherText: '' }
};

let state = structuredClone(DEFAULT_STATE);
let saveTimer = null, selectedStickerId = null;
let pendingImages = [];
let activeAbortController = null;
let editingMsgIndex = -1;
let wbScope = 'global';
let wbCharId = 'char_orange';

function ensureBgLayersAndStyles() {
  if (!document.getElementById('autoBgPresetStyles')) {
    const st = document.createElement('style');
    st.id = 'autoBgPresetStyles';
    st.textContent = `
      #global-outer-bg-layer { position: fixed; inset: 0; z-index: 0; pointer-events: none; background-size: cover; background-position: center; background-repeat: no-repeat; opacity: var(--global-bg-opacity, 0.4); transition: opacity 0.2s ease; }
      #chat-stage-bg-layer { position: absolute; inset: 0; z-index: 1; pointer-events: none; border-radius: 16px; background-size: cover; background-position: center; background-repeat: no-repeat; opacity: var(--chat-bg-opacity, 0.35); transition: opacity 0.2s ease; }
      #sns-inner-bg-layer { position: absolute; inset: -10px; z-index: 0; pointer-events: none; border-radius: 20px; background-size: cover; background-position: center; background-repeat: no-repeat; opacity: var(--sns-inner-bg-opacity, 0.35); transition: opacity 0.2s ease; }
      .sns-container > *:not(#sns-inner-bg-layer):not(.sticker-canvas) { position: relative; z-index: 2; }
      .bubble-preset-grid { display: flex; flex-wrap: wrap; gap: 6px; }
      .bubble-preset-btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--bg-card-solid); color: var(--text-main); font-size: 11px; font-weight: 700; cursor: pointer; transition: 0.2s; }
      .bubble-preset-btn:hover { border-color: var(--theme-accent); transform: translateY(-1px); }
      .bubble-preset-dots { display: inline-flex; gap: 2px; }
      .bubble-preset-dots i { width: 9px; height: 9px; border-radius: 50%; display: inline-block; border: 1px solid rgba(0,0,0,0.15); }
      .bg-setting-item { padding-top: 6px; border-top: 1px dashed var(--border-subtle); display: flex; flex-direction: column; gap: 5px; }
    `;
    document.head.appendChild(st);
  }
  if (!document.getElementById('global-outer-bg-layer')) { const d = document.createElement('div'); d.id = 'global-outer-bg-layer'; document.body.prepend(d); }
  const stage = document.querySelector('.chat-stage');
  if (stage && !document.getElementById('chat-stage-bg-layer')) { const d = document.createElement('div'); d.id = 'chat-stage-bg-layer'; stage.prepend(d); }
  const snsBox = document.querySelector('.sns-container');
  if (snsBox && !document.getElementById('sns-inner-bg-layer')) { const d = document.createElement('div'); d.id = 'sns-inner-bg-layer'; snsBox.prepend(d); }
}

async function initApp() {
  ensureBgLayersAndStyles();
  try {
    const saved = await idbGet('state_v4');
    if (saved) {
      state = {
        ...structuredClone(DEFAULT_STATE), ...saved,
        userProfile: { ...DEFAULT_STATE.userProfile, ...(saved.userProfile || {}) },
        globalLorebook: Array.isArray(saved.globalLorebook) ? saved.globalLorebook : structuredClone(DEFAULT_STATE.globalLorebook),
        params: { ...DEFAULT_STATE.params, ...(saved.params || {}) },
        stickers: { chat: [], hall: [], sns: [], worldbook: [], ...(saved.stickers || {}) },
        backgrounds: {
          outer: { url: '', opacity: 0.4, ...(saved.backgrounds?.outer || {}) },
          chat: { url: '', opacity: 0.35, ...(saved.backgrounds?.chat || {}) },
          snsOuter: { url: saved.snsBg?.url || '', opacity: saved.snsBg?.opacity ?? 0.35, ...(saved.backgrounds?.snsOuter || {}) },
          snsInner: { url: '', opacity: 0.35, ...(saved.backgrounds?.snsInner || {}) }
        },
        bubbleStyle: { ...DEFAULT_STATE.bubbleStyle, ...(saved.bubbleStyle || {}) }
      };
    }
  } catch (e) { console.warn('IDB init fallback:', e); }
  wbCharId = state.currentCharId || state.chars[0]?.id;
  applyThemeAndAccent();
  applyBubbleColors();
  applyAllBackgrounds();
  if (!state.sidebarOpen) document.getElementById('chatSidebar')?.classList.add('collapsed');
  renderSessions();
  renderChatHeader();
  renderMessages();
  renderStickerDrawer();
  ['chat', 'hall', 'sns', 'worldbook'].forEach(renderStickersFor);
  initStickerGlobalEvents();
  initCropperEvents();
}

function saveState(immediate = false) {
  const run = async () => {
    try {
      await idbSet('state_v4', state);
      const t = document.getElementById('saveToast');
      if (t) { t.style.opacity = '1'; clearTimeout(t._hid); t._hid = setTimeout(() => t.style.opacity = '0', 1400); }
    } catch (e) { console.error(e); }
  };
  if (immediate) return run();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(run, 300);
}

/* ================= 4. 主题、配色、4层背景与气泡 ================= */
function applyThemeAndAccent() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-accent-mode', state.accentMode);
  const tBtn = document.getElementById('btnThemeToggle');
  if (tBtn) tBtn.textContent = state.theme === 'dark' ? '☀️ 晨光模式' : '🌙 暮色模式';
  const aBtn = document.getElementById('btnAccentToggle');
  if (aBtn) aBtn.textContent = state.accentMode === 'orange' ? '🍊 柑橘橙' : '🫐 蓝莓紫';
}
function toggleTheme() { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyThemeAndAccent(); saveState(); }
function toggleGlobalAccent() { state.accentMode = state.accentMode === 'orange' ? 'purple' : 'orange'; applyThemeAndAccent(); saveState(); }
function toggleSidebar() { state.sidebarOpen = !state.sidebarOpen; document.getElementById('chatSidebar')?.classList.toggle('collapsed', !state.sidebarOpen); saveState(); }

function applyBubbleColors() {
  const r = document.documentElement.style, b = state.bubbleStyle || {};
  b.meBg ? r.setProperty('--bubble-me-bg', b.meBg) : r.removeProperty('--bubble-me-bg');
  b.meText ? r.setProperty('--bubble-me-text', b.meText) : r.removeProperty('--bubble-me-text');
  b.otherBg ? r.setProperty('--bubble-other-bg', b.otherBg) : r.removeProperty('--bubble-other-bg');
  b.otherText ? r.setProperty('--bubble-other-text', b.otherText) : r.removeProperty('--bubble-other-text');
}
function applyBubblePreset(idx) {
  const p = BUBBLE_PRESETS[idx]; if (!p) return;
  state.bubbleStyle = { meBg: p.meBg, meText: p.meText, otherBg: p.otherBg, otherText: p.otherText };
  applyBubbleColors(); saveState(); renderSettingsTabs();
}
function applyAllBackgrounds() {
  const bgs = state.backgrounds || DEFAULT_STATE.backgrounds;
  [['global-outer-bg-layer', bgs.outer, '--global-bg-opacity'],
   ['chat-stage-bg-layer', bgs.chat, '--chat-bg-opacity'],
   ['cyber-sns-custom-bg-layer', bgs.snsOuter, '--sns-custom-bg-opacity'],
   ['sns-inner-bg-layer', bgs.snsInner, '--sns-inner-bg-opacity']].forEach(([id, cfg, varName]) => {
    const el = document.getElementById(id);
    if (!el || !cfg) return;
    el.style.backgroundImage = cfg.url ? `url("${cfg.url}")` : 'none';
    el.style.setProperty(varName, cfg.opacity ?? 0.35);
  });
}
function uploadBgImage(key, e) {
  const file = e.target?.files?.[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { state.backgrounds[key].url = ev.target.result; applyAllBackgrounds(); saveState(); renderSettingsTabs(); if (key.startsWith('sns')) renderSns(); };
  reader.readAsDataURL(file);
}
function clearBgImage(key) { state.backgrounds[key].url = ''; applyAllBackgrounds(); saveState(); renderSettingsTabs(); if (key.startsWith('sns')) renderSns(); }
function updateBgOpacity(key, val) { state.backgrounds[key].opacity = Number(val); applyAllBackgrounds(); saveState(); }

/* ================= 5. 聊天记录、Vision、Swipe 与流式渲染 ================= */
const getChar = id => state.chars.find(c => c.id === id) || state.chars[0];
const getSession = () => state.sessions.find(s => s.id === state.currentSessionId) || state.sessions[0];

function renderSessions() {
  const list = document.getElementById('sessionList');
  if (!list) return;
  list.innerHTML = state.sessions.map(s => {
    const ch = getChar(s.charId);
    return `<div class="session-item ${s.id === state.currentSessionId ? 'active' : ''}" onclick="switchSession('${s.id}')">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.accent === 'orange' ? '🍊' : '🫐'} ${escapeHtml(s.title)}</span>
      <button class="icon-tiny-btn" onclick="deleteSession('${s.id}', event)" title="删除">✕</button>
    </div>`;
  }).join('');
}

function createNewSession() {
  const ch = getChar(state.currentCharId), id = 'sess_' + Date.now();
  state.sessions.unshift({ id, charId: ch.id, title: `${ch.name}的新手账`, messages: [{ role: 'assistant', content: ch.greeting || '你好呀，今天想聊什么？' }] });
  state.currentSessionId = id; editingMsgIndex = -1;
  saveState(); renderSessions(); renderChatHeader(); renderMessages();
}
function switchSession(id) {
  state.currentSessionId = id; editingMsgIndex = -1;
  const s = getSession(); if (s) state.currentCharId = s.charId;
  saveState(); renderSessions(); renderChatHeader(); renderMessages();
  if (window.innerWidth <= 768) { state.sidebarOpen = false; document.getElementById('chatSidebar')?.classList.add('collapsed'); }
}
function deleteSession(id, e) {
  e.stopPropagation();
  if (state.sessions.length <= 1) return alert('至少保留一条手账记录哦~');
  state.sessions = state.sessions.filter(s => s.id !== id);
  if (state.currentSessionId === id) state.currentSessionId = state.sessions[0].id;
  saveState(); renderSessions(); renderChatHeader(); renderMessages();
}
function renderChatHeader() {
  const ch = getChar(state.currentCharId);
  document.getElementById('chatHeaderName').textContent = ch.name;
  document.getElementById('chatHeaderSub').textContent = ch.tag || '点击头像查看 SNS 主页 ✦';
  document.getElementById('chatHeaderAvatar').innerHTML = ch.avatar ? `<img src="${ch.avatar}">` : (ch.accent === 'orange' ? '🍊' : '🫐');
  const pv = state.providers.find(p => p.id === state.activeProviderId);
  document.getElementById('chatModeBadge').textContent = pv && pv.apiKey ? `⚡ ${pv.model}` : '✨ 演示模式';
}

function formatMessageHtml(raw) {
  let text = String(raw || '');
  const htmlBlocks = [];
  text = text.replace(/```html\s*([\s\S]*?)```/gi, (_, code) => { const idx = htmlBlocks.length; htmlBlocks.push(code.trim()); return `@@HTML_CARD_${idx}@@`; });
  let thinkHtml = '';
  text = text.replace(/<think>([\s\S]*?)<\/think>/gi, (_, inner) => {
    thinkHtml += `<details class="think-capsule"><summary>💭 思绪胶囊（点击展开）</summary><div class="think-content">${escapeHtml(inner.trim())}</div></details>`;
    return '';
  });
  let html = escapeHtml(text.trim());
  for (const r of state.regexRules) {
    if (!r.enabled || !r.pattern) continue;
    try { html = html.replace(new RegExp(r.pattern, 'g'), r.replacement); } catch {}
  }
  html = html.replace(/\n/g, '<br>');
  html = html.replace(/@@HTML_CARD_(\d+)@@/g, (_, idx) => {
    const code = htmlBlocks[Number(idx)] || '';
    return `<div class="html-preview-card">
      <div class="html-preview-bar"><span>🎀 HTML 小剧场卡片</span><button class="icon-tiny-btn" onclick="toggleHtmlRaw(this)" style="width:auto;padding:0 8px;">源码</button></div>
      <iframe class="html-preview-iframe" sandbox="allow-scripts" srcdoc="${escapeHtml(code)}"></iframe>
      <pre class="html-raw-code">${escapeHtml(code)}</pre>
    </div>`;
  });
  return thinkHtml + html;
}
function toggleHtmlRaw(btn) {
  const card = btn.closest('.html-preview-card'), iframe = card.querySelector('.html-preview-iframe'), pre = card.querySelector('.html-raw-code');
  const showRaw = pre.style.display !== 'block';
  pre.style.display = showRaw ? 'block' : 'none'; iframe.style.display = showRaw ? 'none' : 'block'; btn.textContent = showRaw ? '预览' : '源码';
}

function renderMessages(forceScroll = true) {
  const box = document.getElementById('chatMessages'), s = getSession(), ch = getChar(state.currentCharId);
  if (!box || !s) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 110;
  const uProf = state.userProfile || DEFAULT_STATE.userProfile;
  box.innerHTML = s.messages.map((m, idx) => {
    const isUser = m.role === 'user';
    const av = isUser ? (uProf.avatar ? `<img src="${uProf.avatar}">` : '🌸') : (ch.avatar ? `<img src="${ch.avatar}">` : (ch.accent === 'orange' ? '🍊' : '🫐'));
    const senderName = isUser ? (uProf.name || '我') : ch.name;
    const imgsHtml = (m.images && m.images.length) ? `<div class="msg-images-grid">${m.images.map(src => `<img src="${src}">`).join('')}</div>` : '';
    const isEditing = editingMsgIndex === idx;
    const bodyHtml = isEditing
      ? `<textarea class="msg-edit-textarea" id="msgEditArea_${idx}">${escapeHtml(m.content)}</textarea>
         <div style="display:flex;gap:6px;margin-top:6px;justify-content:flex-end;">
           <button class="btn btn-ghost btn-sm" onclick="cancelEditMsg()">取消</button>
           <button class="btn btn-orange btn-sm" onclick="saveEditMsg(${idx})">保存</button>
         </div>`
      : `${imgsHtml}${formatMessageHtml(m.content)}`;

    const swipeHtml = (!isUser && m.swipes && m.swipes.length > 1)
      ? `<span class="swipe-nav"><button onclick="switchSwipe(${idx}, -1)">◀</button>${(m.swipeIdx || 0) + 1}/${m.swipes.length}<button onclick="switchSwipe(${idx}, 1)">▶</button></span>`
      : '';

    return `<div class="msg-row ${isUser ? 'user' : 'assistant'}" data-msg-idx="${idx}">
      <div class="msg-avatar" onclick="${isUser ? 'openPersonaTab()' : 'openCurrentCharSNS()'}">${av}</div>
      <div class="msg-bubble-wrap">
        <div class="msg-sender-tag">${escapeHtml(senderName)}</div>
        <div class="msg-bubble" id="msgBubble_${idx}">${bodyHtml}</div>
        <div class="msg-actions">
          ${swipeHtml}
          <button class="msg-act-btn" onclick="copyMsg(${idx})">📋 复制</button>
          <button class="msg-act-btn" onclick="startEditMsg(${idx})">✏️ 编辑</button>
          <button class="msg-act-btn" onclick="deleteMsg(${idx})">🗑️ 删除</button>
          ${!isUser && idx === s.messages.length - 1 ? `<button class="msg-act-btn" onclick="rerollLastMessage()">🎲 重生成</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
  if (forceScroll || nearBottom) box.scrollTop = box.scrollHeight;
}

function handleChatKeydown(e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendOrStop(); } }
function copyMsg(idx) { const s = getSession(); if (s?.messages[idx]) navigator.clipboard?.writeText(s.messages[idx].content); }
function deleteMsg(idx) { const s = getSession(); if (!s) return; editingMsgIndex = -1; s.messages.splice(idx, 1); saveState(); renderMessages(false); }
function startEditMsg(idx) { editingMsgIndex = idx; renderMessages(false); }
function cancelEditMsg() { editingMsgIndex = -1; renderMessages(false); }
function saveEditMsg(idx) {
  const s = getSession(), area = document.getElementById(`msgEditArea_${idx}`);
  if (!s || !area) return;
  const val = area.value;
  s.messages[idx].content = val;
  if (s.messages[idx].swipes) s.messages[idx].swipes[s.messages[idx].swipeIdx || 0] = val;
  editingMsgIndex = -1; saveState(); renderMessages(false);
}
function switchSwipe(idx, dir) {
  const s = getSession(), m = s?.messages[idx];
  if (!m || !m.swipes || m.swipes.length < 2) return;
  m.swipeIdx = ((m.swipeIdx || 0) + dir + m.swipes.length) % m.swipes.length;
  m.content = m.swipes[m.swipeIdx];
  saveState(); renderMessages(false);
}

function handleChatImageUpload(e) {
  const files = Array.from(e.target?.files || []);
  files.forEach(file => {
    const r = new FileReader();
    r.onload = ev => { pendingImages.push(ev.target.result); renderPendingImages(); };
    r.readAsDataURL(file);
  });
  e.target.value = '';
}
function renderPendingImages() {
  const bar = document.getElementById('pendingImagesBar'); if (!bar) return;
  bar.innerHTML = pendingImages.map((src, i) => `<div class="pending-img-chip"><img src="${src}"><button onclick="pendingImages.splice(${i},1);renderPendingImages();">✕</button></div>`).join('');
}

function setGeneratingState(isGen) {
  const btn = document.getElementById('btnSendOrStop');
  if (!btn) return;
  btn.textContent = isGen ? '⏹️ 停笔' : '发送 ✦';
  btn.classList.toggle('btn-purple', isGen);
  btn.classList.toggle('btn-orange', !isGen);
}
function handleSendOrStop() {
  if (activeAbortController) { activeAbortController.abort(); activeAbortController = null; setGeneratingState(false); return; }
  sendMessage();
}
function sendQuickPrompt(text) {
  if (activeAbortController) return;
  const input = document.getElementById('chatInput');
  if (input) { input.value = input.value ? (input.value + '\n' + text) : text; }
  sendMessage();
}

function rerollLastMessage() {
  if (activeAbortController) return;
  const s = getSession();
  if (!s || !s.messages.length) return;
  const last = s.messages[s.messages.length - 1];
  if (last.role === 'assistant') {
    if (!last.swipes) last.swipes = [last.content];
    triggerAiReply(last);
  } else {
    triggerAiReply(null);
  }
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input?.value.trim() || '';
  if (!text && !pendingImages.length) return;
  const s = getSession();
  const userMsg = { role: 'user', content: text || '（分享了一张图片）' };
  if (pendingImages.length) userMsg.images = [...pendingImages];
  s.messages.push(userMsg);
  if (s.messages.length <= 2 && s.title.includes('新手账')) s.title = (text || '图片手账').slice(0, 14);
  if (input) input.value = '';
  pendingImages = []; renderPendingImages();
  saveState(); renderSessions(); renderMessages();
  await triggerAiReply(null);
}

function collectWorldbookHits(entries, recentText) {
  return (entries || []).filter(lb => {
    if (lb.enabled === false || !lb.content) return false;
    if (lb.alwaysActive) return true;
    return lb.keys && lb.keys.split(/[,，]/).some(k => k.trim() && recentText.includes(k.trim().toLowerCase()));
  }).map(lb => `- ${lb.title ? `【${lb.title}】` : ''}${lb.content}`);
}

function buildApiMessages(ch, historyMsgs) {
  const u = state.userProfile || {};
  const recentText = historyMsgs.map(m => m.content).join('\n').toLowerCase();
  const globalHits = collectWorldbookHits(state.globalLorebook, recentText);
  const charHits = collectWorldbookHits(ch.lorebook, recentText);
  const allHits = [...globalHits, ...charHits];

  const sysParts = [
    state.params.systemPrefix,
    `角色名：${ch.name}\n人设：${ch.persona}`,
    u.name || u.persona ? `对话对象（玩家/我）：${u.name || '我'}${u.persona ? `\n玩家设定：${u.persona}` : ''}` : '',
    allHits.length ? `【当前生效的世界书设定与回忆碎片】：\n${allHits.join('\n')}` : ''
  ].filter(Boolean);

  const apiMsgs = [{ role: 'system', content: sysParts.join('\n\n') }];
  for (const m of historyMsgs) {
    if (!m.content && !(m.images && m.images.length)) continue;
    if (m.role === 'user' && m.images && m.images.length) {
      const parts = [];
      if (m.content) parts.push({ type: 'text', text: m.content });
      m.images.forEach(url => parts.push({ type: 'image_url', image_url: { url } }));
      apiMsgs.push({ role: 'user', content: parts });
    } else {
      apiMsgs.push({ role: m.role, content: m.content });
    }
  }
  return apiMsgs;
}

async function triggerAiReply(reuseTargetMsg) {
  const s = getSession(), ch = getChar(state.currentCharId);
  const pv = state.providers.find(p => p.id === state.activeProviderId);
  let msgObj = reuseTargetMsg;
  if (!msgObj) {
    msgObj = { role: 'assistant', content: '✨ 正在书写心意…', swipes: [], swipeIdx: 0 };
    s.messages.push(msgObj);
  } else {
    msgObj.content = '✨ 正在重写心意…';
  }
  const msgIdx = s.messages.indexOf(msgObj);
  renderMessages();

  if (!pv || !pv.apiKey) {
    await new Promise(r => setTimeout(r, 420));
    const demos = [
      `*轻轻晃了晃手里的玻璃瓶，微笑着看向你* 「只要和${ch.name}在一起，连空气都是柑橘与蓝莓的味道呢。」`,
      `“别担心，*为你披上外套* 不管发生什么，今天的手账里只许写开心的事哦~”`,
      `*指尖轻点着笔记本边缘，认真地看着你* 「这页手账，我想和你一起写满。」`
    ];
    const reply = demos[Math.floor(Math.random() * demos.length)];
    msgObj.content = reply;
    if (!msgObj.swipes) msgObj.swipes = [];
    msgObj.swipes.push(reply);
    msgObj.swipeIdx = msgObj.swipes.length - 1;
    saveState(); renderMessages(); return;
  }

  const history = s.messages.slice(0, msgIdx).slice(-(state.params.contextLimit || 20));
  const payload = {
    model: pv.model || 'gpt-4o-mini',
    messages: buildApiMessages(ch, history),
    temperature: Number(state.params.temperature ?? 0.85),
    top_p: Number(state.params.top_p ?? 0.9),
    max_tokens: Number(state.params.max_tokens ?? 1024),
    stream: !!state.params.stream
  };

  activeAbortController = new AbortController();
  setGeneratingState(true);
  const box = document.getElementById('chatMessages');

  try {
    const url = pv.baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${pv.apiKey}` },
      body: JSON.stringify(payload),
      signal: activeAbortController.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    if (payload.stream && res.body) {
      msgObj.content = '';
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:') || t === 'data: [DONE]') continue;
          try {
            const j = JSON.parse(t.slice(5).trim());
            const delta = j.choices?.[0]?.delta?.content || '';
            if (delta) {
              msgObj.content += delta;
              const bubbleEl = document.getElementById(`msgBubble_${msgIdx}`);
              if (bubbleEl) {
                bubbleEl.textContent = msgObj.content;
                if (box && box.scrollHeight - box.scrollTop - box.clientHeight < 110) box.scrollTop = box.scrollHeight;
              }
            }
          } catch {}
        }
      }
      if (!msgObj.content) msgObj.content = '（空回复）';
    } else {
      const data = await res.json();
      msgObj.content = data.choices?.[0]?.message?.content || '（空回复）';
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      msgObj.content = msgObj.content && !msgObj.content.startsWith('✨ 正在') ? msgObj.content + '\n\n（已停笔）' : '（已停笔）';
    } else {
      msgObj.content = `⚠️ 通信电波受阻：${err.message}`;
    }
  } finally {
    activeAbortController = null;
    setGeneratingState(false);
    if (!msgObj.swipes) msgObj.swipes = [];
    msgObj.swipes.push(msgObj.content);
    msgObj.swipeIdx = msgObj.swipes.length - 1;
    renderMessages(false);
    saveState();
  }
}

function downloadJsonFile(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = filename; a.click();
}
function exportChatJSON() {
  downloadJsonFile(state, `citrus-blueberry-backup-${new Date().toISOString().slice(0, 10)}.json`);
}
function importBackupJson(e) {
  const file = e.target?.files?.[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = async ev => { try { state = { ...structuredClone(DEFAULT_STATE), ...JSON.parse(ev.target.result) }; await saveState(true); location.reload(); } catch { alert('JSON 格式不太对哦~'); } };
  reader.readAsText(file);
}

/* ================= 6. 选人大厅、JSON 角色卡导入/导出 & SNS 主页 ================= */
function toggleOverlayPage(type, charId) {
  if (charId) state.editingCharId = charId;
  const hall = document.getElementById('overlay-hall');
  const sns = document.getElementById('overlay-sns');
  const wb = document.getElementById('overlay-worldbook');

  if (type === 'hall') {
    const open = !hall?.classList.contains('open') || !!charId;
    sns?.classList.remove('open'); wb?.classList.remove('open');
    hall?.classList.toggle('open', open);
    if (open) renderHall();
  } else if (type === 'sns') {
    hall?.classList.remove('open'); wb?.classList.remove('open');
    sns?.classList.add('open'); renderSns();
  } else if (type === 'worldbook') {
    const open = !wb?.classList.contains('open');
    hall?.classList.remove('open'); sns?.classList.remove('open');
    wb?.classList.toggle('open', open);
    if (open) renderWorldbook();
  }
  document.getElementById('navBtnChar')?.classList.toggle('active-pill', hall?.classList.contains('open'));
  document.getElementById('navBtnWorldbook')?.classList.toggle('active-pill', wb?.classList.contains('open'));
}
function closeAllOverlays() {
  ['overlay-hall', 'overlay-sns', 'overlay-worldbook'].forEach(id => document.getElementById(id)?.classList.remove('open'));
  document.getElementById('navBtnChar')?.classList.remove('active-pill');
  document.getElementById('navBtnWorldbook')?.classList.remove('active-pill');
}
function openCurrentCharSNS() { state.editingCharId = state.currentCharId; toggleOverlayPage('sns', state.currentCharId); }

function renderHall() {
  const row = document.getElementById('hallCardsRow'); if (!row) return;
  row.innerHTML = state.chars.map((c, i) => `
    <div class="otome-card" data-accent="${c.accent || 'orange'}" onclick="toggleOverlayPage('sns','${c.id}')">
      <div class="otome-card-top-meta">
        <span>No.0${i + 1} · ${c.accent === 'orange' ? '🍊 柑橘' : '🫐 蓝莓'}</span>
        <span>${c.id === state.currentCharId ? '✦ 对话中' : ''}</span>
      </div>
      <div class="otome-portrait-box">
        ${c.portrait ? `<img src="${c.portrait}">` : `<span style="font-size:54px;">${c.accent === 'orange' ? '🍊' : '🫐'}</span><span class="sub-hint">点击右下角上传立绘</span>`}
        <button class="upload-mini-btn" onclick="event.stopPropagation();openImageEditor('portrait','${c.id}')">📷 换立绘</button>
      </div>
      <div class="otome-info">
        <div class="otome-name">${escapeHtml(c.name)}</div>
        <div class="otome-tag">${escapeHtml(c.tag)}</div>
      </div>
      <div class="otome-card-footer">
        <button class="btn btn-orange btn-sm" onclick="event.stopPropagation();selectAndChatChar('${c.id}')">💬 开聊</button>
        <div style="display:flex;gap:4px;">
          <button class="icon-tiny-btn" title="导出角色卡 JSON" onclick="event.stopPropagation();exportCharCardJson('${c.id}')">📤</button>
          ${state.chars.length > 1 ? `<button class="icon-tiny-btn" title="删除角色" onclick="event.stopPropagation();deleteChar('${c.id}')">✕</button>` : ''}
        </div>
      </div>
    </div>`).join('') + `
    <div class="otome-add-card" onclick="addChar()">
      <span style="font-size:32px;">＋</span>
      <strong>新建手账角色卡</strong>
    </div>`;
}

function normalizeStLoreEntries(entriesObj) {
  const arr = Array.isArray(entriesObj) ? entriesObj : Object.values(entriesObj || {});
  return arr.filter(Boolean).map((it, idx) => ({
    id: 'lb_' + Date.now() + '_' + idx,
    title: it.comment || it.name || it.title || `词条 #${idx + 1}`,
    keys: Array.isArray(it.key) ? it.key.join(', ') : Array.isArray(it.keys) ? it.keys.join(', ') : (it.keys || ''),
    alwaysActive: Boolean(it.constant || it.alwaysActive),
    enabled: it.disable !== undefined ? !it.disable : (it.enabled !== undefined ? !!it.enabled : true),
    content: it.content || ''
  }));
}

function parseImportedCharObject(raw, idxOffset = 0) {
  const d = (raw.spec === 'chara_card_v2' && raw.data) ? raw.data : raw;
  const isSt = d.first_mes !== undefined || d.description !== undefined || d.personality !== undefined || raw.spec === 'chara_card_v2';
  const accent = d.accent || ((state.chars.length + idxOffset) % 2 === 0 ? 'orange' : 'purple');

  let persona = d.persona || '';
  if (isSt && !persona) {
    persona = [
      d.description ? `【角色描述】\n${d.description}` : '',
      d.personality ? `【性格特征】\n${d.personality}` : '',
      d.scenario ? `【背景舞台】\n${d.scenario}` : '',
      d.system_prompt ? `【额外指令】\n${d.system_prompt}` : '',
      d.mes_example ? `【对话风格示例】\n${d.mes_example}` : ''
    ].filter(Boolean).join('\n\n');
  }

  let lorebook = Array.isArray(d.lorebook) ? d.lorebook : [];
  if (d.character_book?.entries) {
    lorebook = normalizeStLoreEntries(d.character_book.entries);
  }

  const tagsArr = Array.isArray(d.tags) ? d.tags.slice(0, 3).join(' · ') : '';
  return {
    id: 'char_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    name: d.name || '未命名旅伴',
    handle: d.handle || `@${(d.name || 'card').replace(/\s+/g, '_').toLowerCase()}`,
    tag: d.tag || tagsArr || (d.creator ? `by ${d.creator}` : '导入手账角色卡'),
    accent,
    avatar: d.avatar || '',
    portrait: d.portrait || '',
    banner: d.banner || '',
    persona: persona || '温柔体贴的伙伴。',
    greeting: d.greeting || d.first_mes || '你好呀，很高兴遇见你~',
    bonds: Array.isArray(d.bonds) ? d.bonds : ['好感度：Lv.1 初遇', '纪念日：今日导入', '专属暗号：秘密'],
    lorebook,
    album: Array.isArray(d.album) && d.album.length === 3 ? d.album : ['', '', '']
  };
}

function importCharCardJson(e) {
  const files = Array.from(e.target?.files || []);
  if (!files.length) return;
  let importedCount = 0;
  Promise.all(files.map(file => new Promise(resolve => {
    const r = new FileReader();
    r.onload = ev => {
      try {
        const json = JSON.parse(ev.target.result);
        const list = Array.isArray(json) ? json : [json];
        list.forEach((item, idx) => {
          state.chars.push(parseImportedCharObject(item, idx));
          importedCount++;
        });
      } catch (err) { console.warn('解析角色卡失败:', file.name, err); }
      resolve();
    };
    r.readAsText(file);
  }))).then(() => {
    e.target.value = '';
    if (!importedCount) return alert('没有识别到有效的角色卡 JSON 哦~');
    saveState(); renderHall();
    alert(`✨ 成功导入 ${importedCount} 张角色卡！`);
  });
}

function exportCharCardJson(id) {
  const ch = getChar(id); if (!ch) return;
  downloadJsonFile(ch, `${ch.name || 'character'}-card.json`);
}

function selectAndChatChar(id) {
  state.currentCharId = id;
  let sess = state.sessions.find(s => s.charId === id);
  if (!sess) {
    const ch = getChar(id);
    sess = { id: 'sess_' + Date.now(), charId: id, title: `${ch.name}的新手账`, messages: [{ role: 'assistant', content: ch.greeting }] };
    state.sessions.unshift(sess);
  }
  state.currentSessionId = sess.id; editingMsgIndex = -1;
  saveState(); closeAllOverlays(); renderSessions(); renderChatHeader(); renderMessages();
}
function confirmSwitchToChar() { selectAndChatChar(state.editingCharId || state.currentCharId); }
function addChar() {
  const id = 'char_' + Date.now();
  state.chars.push({
    id, name: '新旅伴', handle: '@new_memory', tag: '复古手账 · 新相遇', accent: 'orange',
    avatar: '', portrait: '', banner: '', persona: '温柔体贴的伙伴。', greeting: '你好呀，很高兴遇见你~',
    bonds: ['好感度：Lv.1 初遇', '纪念日：今日', '专属暗号：秘密'], lorebook: [], album: ['', '', '']
  });
  saveState(); renderHall();
}
function deleteChar(id) {
  if (state.chars.length <= 1) return;
  state.chars = state.chars.filter(c => c.id !== id);
  if (state.currentCharId === id) selectAndChatChar(state.chars[0].id);
  saveState(); renderHall();
}
function toggleAccentColor() {
  const ch = getChar(state.editingCharId || state.currentCharId);
  ch.accent = ch.accent === 'orange' ? 'purple' : 'orange';
  saveState(); renderSns(); renderHall(); renderChatHeader();
}

function renderSns() {
  const ch = getChar(state.editingCharId || state.currentCharId); if (!ch) return;
  const acc = ch.accent || 'orange';
  document.getElementById('snsProfileCard')?.setAttribute('data-accent', acc);
  const badge = document.getElementById('snsThemeBadge');
  if (badge) badge.textContent = acc === 'orange' ? '🍊 暖橙系档案' : '🫐 蓝莓系档案';
  const bn = document.getElementById('snsBannerBox');
  if (bn) bn.innerHTML = `${ch.banner ? `<img src="${ch.banner}">` : '<span class="sub-hint">点击右下角上传 3:1 SNS 封面横幅</span>'}<button class="upload-mini-btn" onclick="openImageEditor('banner','${ch.id}')">🖼️ 换封面</button>`;
  const av = document.getElementById('snsAvatarBox');
  if (av) { av.innerHTML = ch.avatar ? `<img src="${ch.avatar}">` : (acc === 'orange' ? '🍊' : '🫐'); av.onclick = () => openImageEditor('avatar', ch.id); }
  const nameInp = document.getElementById('snsNameInput'), handleInp = document.getElementById('snsHandleInput');
  if (nameInp) nameInp.value = ch.name || '';
  if (handleInp) handleInp.value = ch.handle || '';

  const list = document.getElementById('snsModulesList'); if (!list) return;
  list.innerHTML = `
    <div class="retro-frame sns-module" data-accent="${acc}">
      <div class="sns-module-header"><span>📖 角色设定 & 开场白</span></div>
      <div class="param-row" style="margin-bottom:10px;"><span class="sub-hint">一句话标签：</span>
        <input class="text-input-sm" value="${escapeHtml(ch.tag)}" oninput="updateCharField('tag', this.value)"></div>
      <div class="param-row" style="margin-bottom:10px;"><span class="sub-hint">核心人设（自动注入 System Prompt）：</span>
        <textarea class="sns-textarea" oninput="updateCharField('persona', this.value)">${escapeHtml(ch.persona)}</textarea></div>
      <div class="param-row"><span class="sub-hint">新对话开场白：</span>
        <textarea class="sns-textarea" oninput="updateCharField('greeting', this.value)">${escapeHtml(ch.greeting)}</textarea></div>
    </div>
    <div class="retro-frame sns-module" data-accent="${acc}">
      <div class="sns-module-header">
        <span>📖 TA 的专属世界书（${(ch.lorebook || []).length} 条）</span>
        <button class="btn btn-ghost btn-sm" onclick="openCharWorldbook('${ch.id}')">在世界书界面管理 ➔</button>
      </div>
      <span class="sub-hint">提示：点击右上角可直接进入独立世界书页面，支持常驻/关键词切换与 JSON 导入导出~</span>
    </div>
    <div class="retro-frame sns-module" data-accent="${acc}">
      <div class="sns-module-header"><span>💞 羁绊纪念手账</span><button class="btn btn-ghost btn-sm" onclick="addBond()">+ 记一笔</button></div>
      <div class="bond-grid">
        ${(ch.bonds || []).map((b, i) => `
          <div class="bond-item">
            <div class="bond-label" style="display:flex;justify-content:space-between;"><span>纪念 #${i + 1}</span><span style="cursor:pointer;" onclick="deleteBond(${i})">✕</span></div>
            <input class="bond-input" value="${escapeHtml(b)}" oninput="updateBond(${i}, this.value)">
          </div>`).join('')}
      </div>
    </div>
    <div class="retro-frame sns-module" data-accent="${acc}">
      <div class="sns-module-header"><span>📷 拍立得纪念相册</span></div>
      <div class="sns-album-grid">
        ${(ch.album || ['', '', '']).map((img, i) => `<div class="album-slot" onclick="openImageEditor('album','${ch.id}',${i})">${img ? `<img src="${img}">` : '📷 点击上传'}<span class="album-slot-cap">MEMORY #0${i + 1}</span></div>`).join('')}
      </div>
    </div>
    <div class="cyber-setting-addon-card">
      <div class="cyber-setting-addon-title">🌌 SNS 主页背景壁纸</div>
      <div class="cyber-setting-row"><span>框外底部背景：</span><div class="btn-group">
        <label class="cyber-mini-btn" style="cursor:pointer;">🖼️ 上传<input type="file" accept="image/*" hidden onchange="uploadBgImage('snsOuter',event)"></label>
        <button class="cyber-mini-btn" onclick="clearBgImage('snsOuter')">清除</button></div></div>
      <input type="range" min="0" max="1" step="0.05" value="${state.backgrounds.snsOuter.opacity ?? 0.35}" oninput="updateBgOpacity('snsOuter',this.value)">
      <div class="cyber-setting-row"><span>档案框内背景：</span><div class="btn-group">
        <label class="cyber-mini-btn" style="cursor:pointer;">🖼️ 上传<input type="file" accept="image/*" hidden onchange="uploadBgImage('snsInner',event)"></label>
        <button class="cyber-mini-btn" onclick="clearBgImage('snsInner')">清除</button></div></div>
      <input type="range" min="0" max="1" step="0.05" value="${state.backgrounds.snsInner.opacity ?? 0.35}" oninput="updateBgOpacity('snsInner',this.value)">
    </div>`;
}

function saveCurrentCharMeta() {
  const ch = getChar(state.editingCharId || state.currentCharId);
  ch.name = document.getElementById('snsNameInput')?.value || ch.name;
  ch.handle = document.getElementById('snsHandleInput')?.value || ch.handle;
  saveState(); renderChatHeader(); renderSessions();
}
function updateCharField(field, val) { const ch = getChar(state.editingCharId || state.currentCharId); ch[field] = val; saveState(); renderChatHeader(); }
function addBond() { const ch = getChar(state.editingCharId || state.currentCharId); ch.bonds = ch.bonds || []; ch.bonds.push('新羁绊：点击编辑'); saveState(); renderSns(); }
function updateBond(i, val) { const ch = getChar(state.editingCharId || state.currentCharId); if (ch.bonds) ch.bonds[i] = val; saveState(); }
function deleteBond(i) { const ch = getChar(state.editingCharId || state.currentCharId); ch.bonds?.splice(i, 1); saveState(); renderSns(); }

/* ================= 6.5 独立世界书界面 (Worldbook) ================= */
function openCharWorldbook(charId) {
  wbScope = 'char';
  wbCharId = charId;
  toggleOverlayPage('worldbook');
}
function setWbScope(scope) { wbScope = scope; renderWorldbook(); }
function setWbCharId(id) { wbCharId = id; renderWorldbook(); }

function getActiveWbList() {
  if (wbScope === 'global') {
    state.globalLorebook = state.globalLorebook || [];
    return state.globalLorebook;
  }
  const ch = getChar(wbCharId);
  ch.lorebook = ch.lorebook || [];
  return ch.lorebook;
}

function renderWorldbook() {
  const gBtn = document.getElementById('wbScopeGlobalBtn');
  const cBtn = document.getElementById('wbScopeCharBtn');
  const sel = document.getElementById('wbCharSelect');
  const hint = document.getElementById('wbScopeHint');
  if (gBtn && cBtn) {
    gBtn.className = `btn btn-sm ${wbScope === 'global' ? 'btn-purple' : 'btn-ghost'}`;
    cBtn.className = `btn btn-sm ${wbScope === 'char' ? 'btn-orange' : 'btn-ghost'}`;
  }
  if (sel) {
    sel.style.display = wbScope === 'char' ? 'inline-block' : 'none';
    sel.innerHTML = state.chars.map(c => `<option value="${c.id}" ${c.id === wbCharId ? 'selected' : ''}>${c.accent === 'orange' ? '🍊' : '🫐'} ${escapeHtml(c.name)}</option>`).join('');
  }
  if (hint) {
    const ch = getChar(wbCharId);
    hint.textContent = wbScope === 'global'
      ? '🌐 当前查看【全局通用世界书】：所有角色对话都会读取。🔵常驻 会一直注入，🟢关键词 会在聊到对应词语时自动触发。'
      : `🎭 当前查看【${ch.name} 的专属世界书】：仅在与 ${ch.name} 聊天时生效。`;
  }

  const list = getActiveWbList();
  const q = (document.getElementById('wbSearchInput')?.value || '').trim().toLowerCase();
  const box = document.getElementById('wbEntriesList');
  if (!box) return;

  const filtered = list.map((item, idx) => ({ item, idx })).filter(({ item }) => {
    if (!q) return true;
    return (item.title || '').toLowerCase().includes(q) || (item.keys || '').toLowerCase().includes(q) || (item.content || '').toLowerCase().includes(q);
  });

  if (!filtered.length) {
    box.innerHTML = `<div class="retro-frame wb-empty-box">📖 这里还没有词条哦~ 点击右上角 <strong>“＋ 新建词条”</strong> 或 <strong>“📥 导入世界书 JSON”</strong> 吧！</div>`;
    return;
  }

  box.innerHTML = filtered.map(({ item, idx }) => {
    const enabled = item.enabled !== false;
    const isAlways = !!item.alwaysActive;
    return `<div class="retro-frame wb-entry-card ${enabled ? '' : 'disabled-entry'}">
      <div class="wb-entry-head">
        <div class="wb-entry-title-wrap">
          <input type="checkbox" ${enabled ? 'checked' : ''} onchange="updateWbField(${idx},'enabled',this.checked)" title="启用/禁用此词条">
          <input class="wb-title-input" placeholder="词条标题 / 备注..." value="${escapeHtml(item.title || '')}" oninput="updateWbField(${idx},'title',this.value)">
        </div>
        <div class="btn-group">
          <button class="wb-mode-pill ${isAlways ? 'is-always' : 'is-keyword'}" onclick="updateWbField(${idx},'alwaysActive',${!isAlways},true)">
            ${isAlways ? '🔵 常驻生效' : '🟢 关键词触发'}
          </button>
          <button class="icon-tiny-btn" onclick="deleteWbEntry(${idx})" title="删除词条">✕</button>
        </div>
      </div>
      ${isAlways ? '' : `<input class="text-input-sm" placeholder="触发关键词（多个词用逗号隔开，如：天台, 汽水, 约定）" value="${escapeHtml(item.keys || '')}" oninput="updateWbField(${idx},'keys',this.value)">`}
      <textarea class="sns-textarea" placeholder="写下命中后要注入给 AI 的世界观设定、回忆或人物关系..." oninput="updateWbField(${idx},'content',this.value)">${escapeHtml(item.content || '')}</textarea>
    </div>`;
  }).join('');
}

function addWbEntry() {
  const list = getActiveWbList();
  list.unshift({ id: 'wb_' + Date.now(), title: '新世界书词条', keys: '', alwaysActive: false, enabled: true, content: '' });
  saveState(); renderWorldbook();
}
function updateWbField(idx, field, val, needRender = false) {
  const list = getActiveWbList();
  if (!list[idx]) return;
  list[idx][field] = val;
  saveState();
  if (needRender || field === 'enabled') renderWorldbook();
}
function deleteWbEntry(idx) {
  const list = getActiveWbList();
  list.splice(idx, 1);
  saveState(); renderWorldbook();
}
function exportWorldbookJson() {
  const list = getActiveWbList();
  const name = wbScope === 'global' ? 'global-worldbook' : `${getChar(wbCharId).name}-worldbook`;
  downloadJsonFile({ entries: list }, `${name}.json`);
}
function importWorldbookJson(e) {
  const file = e.target?.files?.[0]; if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    try {
      const json = JSON.parse(ev.target.result);
      const rawEntries = Array.isArray(json) ? json : (json.entries || json.lorebook || []);
      const normalized = normalizeStLoreEntries(rawEntries);
      if (!normalized.length) return alert('没有在 JSON 里找到有效的世界书词条哦~');
      const list = getActiveWbList();
      list.unshift(...normalized);
      saveState(); renderWorldbook();
      alert(`✨ 成功导入 ${normalized.length} 条世界书词条！`);
    } catch { alert('世界书 JSON 格式不太对哦~'); }
    e.target.value = '';
  };
  r.readAsText(file);
}

/* ================= 7. 手账贴纸工坊 ================= */
function getActiveStickerLayer() {
  if (document.getElementById('overlay-hall')?.classList.contains('open')) return 'hall';
  if (document.getElementById('overlay-sns')?.classList.contains('open')) return 'sns';
  if (document.getElementById('overlay-worldbook')?.classList.contains('open')) return 'worldbook';
  return 'chat';
}
function toggleStickerDrawer() {
  const d = document.getElementById('stickerDrawer'), open = d?.classList.toggle('open');
  document.getElementById('navBtnStickers')?.classList.toggle('active-pill', open);
}
function renderStickerDrawer() {
  const grid = document.getElementById('presetStickerGrid'); if (!grid) return;
  const presetHtml = PRESET_STICKERS.map(st => `<button class="sticker-preset-btn" onclick="addSticker('preset','${st.id}')"><div style="width:46px;height:46px;">${st.render()}</div><span>${st.name}</span></button>`).join('');
  const customHtml = (state.customStickers || []).map((url, i) => `<button class="sticker-preset-btn" onclick="addSticker('custom',${i})"><img src="${url}" style="width:46px;height:46px;object-fit:contain;"><span>自定义#${i + 1}</span></button>`).join('');
  grid.innerHTML = presetHtml + customHtml;
}
function addSticker(kind, ref) {
  const layer = getActiveStickerLayer(), id = 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  state.stickers[layer] = state.stickers[layer] || [];
  const item = { id, kind, ref, x: 42 + Math.random() * 16, y: 38 + Math.random() * 16, size: 84, rotate: Math.round((Math.random() - 0.5) * 16), flipX: false, bg: '#FBE6DA', border: '#E5956C', text: '今日心动✦' };
  state.stickers[layer].push(item); selectedStickerId = id;
  saveState(); renderStickersFor(layer); syncStickerControls(item);
}
function renderStickersFor(layer) {
  const box = document.getElementById(`canvas-${layer}`); if (!box) return;
  box.innerHTML = (state.stickers[layer] || []).map(st => {
    const inner = st.kind === 'custom' ? `<img src="${state.customStickers[st.ref] || ''}" class="sticker-white-diecut" draggable="false">` : (PRESET_STICKERS.find(p => p.id === st.ref) || PRESET_STICKERS[0]).render(st.bg, st.border, st.text);
    const sel = st.id === selectedStickerId ? 'selected' : '', tf = `translate(-50%,-50%) rotate(${st.rotate}deg) scaleX(${st.flipX ? -1 : 1})`;
    return `<div class="sticker-item ${sel}" data-id="${st.id}" data-layer="${layer}" style="left:${st.x}%;top:${st.y}%;width:${st.size || 84}px;height:${st.size || 84}px;transform:${tf};">${inner}</div>`;
  }).join('');
}
function findSelectedSticker() {
  for (const layer of ['chat', 'hall', 'sns', 'worldbook']) { const item = (state.stickers[layer] || []).find(s => s.id === selectedStickerId); if (item) return { layer, item }; }
  return null;
}
function syncStickerControls(item) {
  const panel = document.getElementById('stickerControls'); if (!panel) return;
  panel.classList.toggle('show', !!item); if (!item) return;
  document.getElementById('stickerScaleRange').value = item.size || 84;
  document.getElementById('stickerRotateRange').value = item.rotate || 0;
  const def = item.kind === 'preset' ? PRESET_STICKERS.find(p => p.id === item.ref) : null;
  document.getElementById('stickerColorPickerWrap').style.display = def?.hasColor ? 'flex' : 'none';
  document.getElementById('btnEditBubbleText').style.display = def?.hasText ? 'inline-flex' : 'none';
}
function updateSelectedSticker() { const f = findSelectedSticker(); if (!f) return; f.item.size = Number(document.getElementById('stickerScaleRange')?.value || 84); f.item.rotate = Number(document.getElementById('stickerRotateRange')?.value || 0); saveState(); renderStickersFor(f.layer); }
function duplicateSelectedSticker() { const f = findSelectedSticker(); if (!f) return; const copy = { ...structuredClone(f.item), id: 'stk_' + Date.now(), x: Math.min(92, f.item.x + 5), y: Math.min(92, f.item.y + 5) }; state.stickers[f.layer].push(copy); selectedStickerId = copy.id; saveState(); renderStickersFor(f.layer); syncStickerControls(copy); }
function flipSelectedSticker() { const f = findSelectedSticker(); if (!f) return; f.item.flipX = !f.item.flipX; saveState(); renderStickersFor(f.layer); }
function changeStickerColor(bg, border) { const f = findSelectedSticker(); if (!f) return; f.item.bg = bg; f.item.border = border; saveState(); renderStickersFor(f.layer); }
function editBubbleText() { const f = findSelectedSticker(); if (!f) return; const t = prompt('✏️ 输入气泡文字：', f.item.text || '今日心动✦'); if (t !== null) { f.item.text = t; saveState(); renderStickersFor(f.layer); } }
function deleteSelectedSticker() { const f = findSelectedSticker(); if (!f) return; state.stickers[f.layer] = state.stickers[f.layer].filter(s => s.id !== f.item.id); deselectSticker(); saveState(); renderStickersFor(f.layer); }
function deselectSticker() { selectedStickerId = null; syncStickerControls(null); ['chat', 'hall', 'sns', 'worldbook'].forEach(renderStickersFor); }
function handleCustomStickerUpload(e) {
  const file = e.target?.files?.[0]; if (!file) return;
  const r = new FileReader(); r.onload = ev => { state.customStickers = state.customStickers || []; state.customStickers.push(ev.target.result); saveState(); renderStickerDrawer(); };
  r.readAsDataURL(file);
}
function initStickerGlobalEvents() {
  let dragInfo = null;
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('.sticker-item');
    if (!el) { if (!e.target.closest('#stickerDrawer') && !e.target.closest('#stickerControls') && selectedStickerId) deselectSticker(); return; }
    e.preventDefault(); e.stopPropagation();
    const { id, layer } = el.dataset; selectedStickerId = id;
    const item = (state.stickers[layer] || []).find(s => s.id === id); if (!item) return;
    document.querySelectorAll('.sticker-item.selected').forEach(n => n.classList.remove('selected'));
    el.classList.add('selected'); syncStickerControls(item);
    try { el.setPointerCapture(e.pointerId); } catch {}
    dragInfo = { el, layer, item, parent: el.parentElement.getBoundingClientRect(), startX: e.clientX, startY: e.clientY, origX: item.x, origY: item.y };
  });
  document.addEventListener('pointermove', e => {
    if (!dragInfo) return;
    e.preventDefault();
    dragInfo.item.x = Math.max(0, Math.min(100, dragInfo.origX + ((e.clientX - dragInfo.startX) / dragInfo.parent.width) * 100));
    dragInfo.item.y = Math.max(0, Math.min(100, dragInfo.origY + ((e.clientY - dragInfo.startY) / dragInfo.parent.height) * 100));
    dragInfo.el.style.left = dragInfo.item.x + '%'; dragInfo.el.style.top = dragInfo.item.y + '%';
  });
  const endDrag = () => { if (dragInfo) { dragInfo = null; saveState(); } };
  document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
}

/* ================= 8. 拍立得可视化框选裁剪器 ================= */
let edCtx = { target: '', charId: '', index: 0, img: null, rotate: 0, filter: 'none', maxDim: 3840, ratio: 0, box: { x: 40, y: 20, w: 200, h: 200 } };

function openImageEditor(target, charId = '', index = 0) {
  edCtx.target = target; edCtx.charId = charId || state.editingCharId || state.currentCharId; edCtx.index = index;
  edCtx.ratio = target === 'avatar' || target === 'userAvatar' ? 1 : target === 'banner' ? 3 : target === 'portrait' ? 0.75 : 0;
  edCtx.rotate = 0; edCtx.img = null;
  document.getElementById('editorEmptyTip').style.display = 'block';
  document.getElementById('cropBox').style.display = 'none';
  const c = document.getElementById('editorCanvas'); if (c) { c.width = 0; c.height = 0; }
  document.getElementById('imageEditorModal')?.classList.add('open');
}
function closeImageEditor() { document.getElementById('imageEditorModal')?.classList.remove('open'); }
function loadImageToEditor(e) {
  const file = e.target?.files?.[0]; if (!file) return;
  const r = new FileReader();
  r.onload = ev => { const img = new Image(); img.onload = () => { edCtx.img = img; edCtx.rotate = 0; document.getElementById('editorEmptyTip').style.display = 'none'; drawEditorCanvas(); initCropBoxPosition(); }; img.src = ev.target.result; };
  r.readAsDataURL(file);
}
function getFilterCss(f) { return f === 'cel' ? 'contrast(1.12) saturate(1.2)' : f === 'sunset' ? 'sepia(0.28) saturate(1.25) hue-rotate(-8deg)' : f === 'violet' ? 'saturate(1.15) hue-rotate(12deg) contrast(1.06)' : 'none'; }
function drawEditorCanvas() {
  const c = document.getElementById('editorCanvas'), stage = document.getElementById('editorStage');
  if (!c || !stage || !edCtx.img) return;
  const img = edCtx.img, rot = edCtx.rotate % 360;
  const sw = (rot === 90 || rot === 270) ? img.height : img.width, sh = (rot === 90 || rot === 270) ? img.width : img.height;
  const scale = Math.min((stage.clientWidth - 16) / sw, (stage.clientHeight - 16) / sh, 1);
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  const ctx = c.getContext('2d'); ctx.filter = getFilterCss(edCtx.filter); ctx.save();
  ctx.translate(c.width / 2, c.height / 2); ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale, img.height * scale);
  ctx.restore();
}
function initCropBoxPosition() {
  const c = document.getElementById('editorCanvas'), box = document.getElementById('cropBox');
  if (!c || !box || !c.width) return;
  let w = c.width * 0.8, h = edCtx.ratio ? w / edCtx.ratio : c.height * 0.8;
  if (h > c.height * 0.85) { h = c.height * 0.85; if (edCtx.ratio) w = h * edCtx.ratio; }
  edCtx.box = { x: c.offsetLeft + (c.width - w) / 2, y: c.offsetTop + (c.height - h) / 2, w, h };
  syncCropBoxDom(); box.style.display = 'block';
}
function syncCropBoxDom() {
  const box = document.getElementById('cropBox'); if (!box) return;
  box.style.left = edCtx.box.x + 'px'; box.style.top = edCtx.box.y + 'px'; box.style.width = edCtx.box.w + 'px'; box.style.height = edCtx.box.h + 'px';
}
function setCropRatio(r) { edCtx.ratio = r; initCropBoxPosition(); }
function rotateEditorImg() { edCtx.rotate = (edCtx.rotate + 90) % 360; drawEditorCanvas(); initCropBoxPosition(); }
function setEditorFilter(f, btn) { edCtx.filter = f; btn?.parentElement?.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active')); btn?.classList.add('active'); drawEditorCanvas(); }
function setEditorQuality(dim, btn) { edCtx.maxDim = dim; btn?.parentElement?.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active')); btn?.classList.add('active'); }
function initCropperEvents() {
  const box = document.getElementById('cropBox'), handle = document.getElementById('cropHandle');
  if (!box || !handle) return;
  let mode = '', sx = 0, sy = 0, orig = null;
  box.addEventListener('pointerdown', e => { mode = e.target === handle ? 'resize' : 'move'; sx = e.clientX; sy = e.clientY; orig = { ...edCtx.box }; e.stopPropagation(); });
  window.addEventListener('pointermove', e => {
    if (!mode || !orig) return;
    const c = document.getElementById('editorCanvas'), minX = c.offsetLeft, minY = c.offsetTop, maxX = minX + c.width, maxY = minY + c.height;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (mode === 'move') {
      edCtx.box.x = Math.max(minX, Math.min(maxX - orig.w, orig.x + dx));
      edCtx.box.y = Math.max(minY, Math.min(maxY - orig.h, orig.y + dy));
    } else {
      let nw = Math.max(40, Math.min(maxX - orig.x, orig.w + dx));
      let nh = edCtx.ratio ? nw / edCtx.ratio : Math.max(40, Math.min(maxY - orig.y, orig.h + dy));
      if (orig.y + nh > maxY) { nh = maxY - orig.y; if (edCtx.ratio) nw = nh * edCtx.ratio; }
      edCtx.box.w = nw; edCtx.box.h = nh;
    }
    syncCropBoxDom();
  });
  window.addEventListener('pointerup', () => { mode = ''; });
}
function saveCroppedImage() {
  const c = document.getElementById('editorCanvas');
  if (!edCtx.img || !c || !c.width) return closeImageEditor();
  const img = edCtx.img, rot = edCtx.rotate % 360;
  const sw = (rot === 90 || rot === 270) ? img.height : img.width, sh = (rot === 90 || rot === 270) ? img.width : img.height;
  const rx = sw / c.width, ry = sh / c.height;
  const cx = (edCtx.box.x - c.offsetLeft) * rx, cy = (edCtx.box.y - c.offsetTop) * ry, cw = edCtx.box.w * rx, ch = edCtx.box.h * ry;
  const outScale = Math.min(1, edCtx.maxDim / Math.max(cw, ch));
  const out = document.createElement('canvas'); out.width = Math.max(1, Math.round(cw * outScale)); out.height = Math.max(1, Math.round(ch * outScale));
  const octx = out.getContext('2d'); octx.filter = getFilterCss(edCtx.filter);
  const tmp = document.createElement('canvas'); tmp.width = sw; tmp.height = sh;
  const tctx = tmp.getContext('2d'); tctx.translate(sw / 2, sh / 2); tctx.rotate((rot * Math.PI) / 180); tctx.drawImage(img, -img.width / 2, -img.height / 2);
  octx.drawImage(tmp, cx, cy, cw, ch, 0, 0, out.width, out.height);
  const dataUrl = out.toDataURL('image/jpeg', 0.9);
  if (edCtx.target === 'userAvatar') {
    state.userProfile.avatar = dataUrl;
  } else {
    const chObj = getChar(edCtx.charId);
    if (edCtx.target === 'avatar') chObj.avatar = dataUrl;
    else if (edCtx.target === 'portrait') chObj.portrait = dataUrl;
    else if (edCtx.target === 'banner') chObj.banner = dataUrl;
    else if (edCtx.target === 'album') { chObj.album = chObj.album || ['', '', '']; chObj.album[edCtx.index] = dataUrl; }
  }
  saveState(); closeImageEditor(); renderChatHeader(); renderMessages(false); renderHall(); renderSns(); renderSettingsTabs();
}

/* ================= 9. 设置抽屉、我的人设、正则与多 API 供应商 ================= */
function toggleSettingsDrawer() {
  const d = document.getElementById('settingsDrawer'), open = d?.classList.toggle('open');
  document.getElementById('navBtnSettings')?.classList.toggle('active-pill', open);
  if (open) renderSettingsTabs();
}
function switchTunerTab(tab, el) {
  document.querySelectorAll('.tuner-tab').forEach(t => t.classList.remove('active'));
  el?.classList.add('active');
  ['params', 'persona', 'regex', 'api'].forEach(k => { const b = document.getElementById(`tuner-${k}`); if (b) b.style.display = k === tab ? 'flex' : 'none'; });
  renderSettingsTabs();
}
function openPersonaTab() {
  const d = document.getElementById('settingsDrawer');
  if (!d?.classList.contains('open')) toggleSettingsDrawer();
  switchTunerTab('persona', document.querySelectorAll('.tuner-tab')[1]);
}

function renderSettingsTabs() {
  const p = state.params, pBox = document.getElementById('tuner-params');
  if (pBox) {
    pBox.innerHTML = `
      <div class="param-row"><div class="param-label-row"><span>Temperature (创造力)</span><span class="param-val" id="valTemp">${p.temperature}</span></div>
        <input type="range" min="0" max="2" step="0.05" value="${p.temperature}" oninput="state.params.temperature=Number(this.value);document.getElementById('valTemp').textContent=this.value;saveState();"></div>
      <div class="param-row"><div class="param-label-row"><span>Top P (核采样)</span><span class="param-val" id="valTopP">${p.top_p}</span></div>
        <input type="range" min="0" max="1" step="0.05" value="${p.top_p}" oninput="state.params.top_p=Number(this.value);document.getElementById('valTopP').textContent=this.value;saveState();"></div>
      <div class="param-row"><div class="param-label-row"><span>Max Tokens (回复长度)</span><span class="param-val" id="valTok">${p.max_tokens}</span></div>
        <input type="range" min="128" max="4096" step="64" value="${p.max_tokens}" oninput="state.params.max_tokens=Number(this.value);document.getElementById('valTok').textContent=this.value;saveState();"></div>
      <div class="param-row"><div class="param-label-row"><span>上下文记忆条数</span><span class="param-val" id="valCtx">${p.contextLimit}</span></div>
        <input type="range" min="4" max="60" step="2" value="${p.contextLimit}" oninput="state.params.contextLimit=Number(this.value);document.getElementById('valCtx').textContent=this.value;saveState();"></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;cursor:pointer;">
        <input type="checkbox" ${p.stream ? 'checked' : ''} onchange="state.params.stream=this.checked;saveState();"> 启用流式打字机输出 (Stream)
      </label>
      <div class="param-row"><span class="param-label-row">全局前置指令 (System Prefix)</span>
        <textarea class="sns-textarea" style="min-height:60px;" oninput="state.params.systemPrefix=this.value;saveState();">${escapeHtml(p.systemPrefix)}</textarea>
      </div>
      <div class="cyber-setting-addon-card">
        <div class="cyber-setting-addon-title">🎨 气泡配色预设 & 自定义</div>
        <div class="bubble-preset-grid">
          ${BUBBLE_PRESETS.map((bp, idx) => `<button class="bubble-preset-btn" onclick="applyBubblePreset(${idx})"><span class="bubble-preset-dots"><i style="background:${bp.meBg}"></i><i style="background:${bp.otherBg}"></i></span>${bp.name}</button>`).join('')}
        </div>
        <div class="cyber-setting-row"><span>我的气泡(底/字)</span><div class="btn-group">
          <input type="color" value="${state.bubbleStyle.meBg || '#FBE6DA'}" onchange="state.bubbleStyle.meBg=this.value;applyBubbleColors();saveState();">
          <input type="color" value="${state.bubbleStyle.meText || '#3A3248'}" onchange="state.bubbleStyle.meText=this.value;applyBubbleColors();saveState();">
        </div></div>
        <div class="cyber-setting-row"><span>TA 的气泡(底/字)</span><div class="btn-group">
          <input type="color" value="${state.bubbleStyle.otherBg || '#EAE3F8'}" onchange="state.bubbleStyle.otherBg=this.value;applyBubbleColors();saveState();">
          <input type="color" value="${state.bubbleStyle.otherText || '#3A3248'}" onchange="state.bubbleStyle.otherText=this.value;applyBubbleColors();saveState();">
        </div></div>
        <div class="cyber-setting-row">
          <button class="cyber-mini-btn" onclick="state.bubbleStyle={meBg:'',meText:'',otherBg:'',otherText:''};applyBubbleColors();saveState();renderSettingsTabs();">恢复默认气泡</button>
          <label class="cyber-mini-btn" style="cursor:pointer;">📥 导入备份<input type="file" accept=".json" hidden onchange="importBackupJson(event)"></label>
        </div>
      </div>
      <div class="cyber-setting-addon-card">
        <div class="cyber-setting-addon-title">🖼️ 全站背景壁纸工坊</div>
        ${[['outer', '聊天框外底部背景'], ['chat', '聊天框内背景'], ['snsOuter', 'SNS 框外底部背景'], ['snsInner', 'SNS 框内背景']].map(([k, label]) => `
          <div class="bg-setting-item">
            <div class="cyber-setting-row"><span>${label}</span><div class="btn-group">
              <label class="cyber-mini-btn" style="cursor:pointer;">🖼️ 上传<input type="file" accept="image/*" hidden onchange="uploadBgImage('${k}',event)"></label>
              <button class="cyber-mini-btn" onclick="clearBgImage('${k}')">清除</button></div></div>
            <input type="range" min="0" max="1" step="0.05" value="${state.backgrounds[k]?.opacity ?? 0.35}" oninput="updateBgOpacity('${k}',this.value)">
          </div>`).join('')}
      </div>`;
  }

  const uBox = document.getElementById('tuner-persona'), u = state.userProfile || DEFAULT_STATE.userProfile;
  if (uBox) {
    uBox.innerHTML = `
      <div class="cyber-setting-addon-card">
        <div class="cyber-setting-addon-title">🎀 我的手账名片 (User Persona)</div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="msg-avatar" style="width:54px;height:54px;" onclick="openImageEditor('userAvatar')">${u.avatar ? `<img src="${u.avatar}">` : '🌸'}</div>
          <div class="btn-group" style="flex-direction:column;align-items:flex-start;">
            <button class="cyber-mini-btn" onclick="openImageEditor('userAvatar')">📷 上传我的头像</button>
            ${u.avatar ? `<button class="cyber-mini-btn" onclick="state.userProfile.avatar='';saveState();renderMessages(false);renderSettingsTabs();">恢复默认🌸</button>` : ''}
          </div>
        </div>
        <div class="param-row"><span class="sub-hint">我的昵称：</span>
          <input class="text-input-sm" value="${escapeHtml(u.name)}" oninput="state.userProfile.name=this.value;saveState();renderMessages(false);"></div>
        <div class="param-row"><span class="sub-hint">我的设定（将自动注入给 AI 认识你）：</span>
          <textarea class="sns-textarea" placeholder="例：我是喜欢穿复古水手服、随身带着橘子味润唇膏的美少女..." oninput="state.userProfile.persona=this.value;saveState();">${escapeHtml(u.persona)}</textarea></div>
      </div>`;
  }

  const rBox = document.getElementById('tuner-regex');
  if (rBox) {
    rBox.innerHTML = `<button class="btn btn-purple btn-sm" onclick="addRegexRule()">+ 新增正则美化规则</button>` +
      state.regexRules.map(r => `<div class="regex-card"><div style="display:flex;justify-content:space-between;align-items:center;"><label style="font-weight:700;"><input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="toggleRegex('${r.id}')"> ${escapeHtml(r.name)}</label><button class="icon-tiny-btn" onclick="deleteRegex('${r.id}')">✕</button></div><div class="sub-hint">匹配：<code>${escapeHtml(r.pattern)}</code></div></div>`).join('');
  }

  const aBox = document.getElementById('tuner-api');
  if (aBox) {
    aBox.innerHTML = `<button class="btn btn-orange btn-sm" onclick="addProvider()">+ 新增 API 节点</button>` +
      state.providers.map(pv => `<div class="provider-card ${pv.id === state.activeProviderId ? 'active-provider' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="cursor:pointer;" onclick="selectProvider('${pv.id}')">${pv.id === state.activeProviderId ? '⚡ ' : '○ '}${escapeHtml(pv.name)}</strong>
          <div class="btn-group">
            <button class="cyber-mini-btn" onclick="testProvider('${pv.id}', this)">⚡ 测试</button>
            ${state.providers.length > 1 ? `<button class="icon-tiny-btn" onclick="deleteProvider('${pv.id}')">✕</button>` : ''}
          </div>
        </div>
        <input class="text-input-sm" placeholder="节点名称" value="${escapeHtml(pv.name)}" oninput="updateProvider('${pv.id}','name',this.value)">
        <input class="text-input-sm" placeholder="Base URL" value="${escapeHtml(pv.baseUrl)}" oninput="updateProvider('${pv.id}','baseUrl',this.value)">
        <input class="text-input-sm" type="password" placeholder="API Key" value="${escapeHtml(pv.apiKey)}" oninput="updateProvider('${pv.id}','apiKey',this.value)">
        <div style="display:flex;gap:6px;">
          <input class="text-input-sm" placeholder="模型名" value="${escapeHtml(pv.model)}" oninput="updateProvider('${pv.id}','model',this.value)">
          <button class="cyber-mini-btn" style="flex-shrink:0;" onclick="fetchProviderModels('${pv.id}', this)">🔍 拉取</button>
        </div>
        ${(pv.modelsCache && pv.modelsCache.length) ? `<select class="text-input-sm" onchange="updateProvider('${pv.id}','model',this.value);renderSettingsTabs();"><option value="">-- 快速选择已拉取模型 (${pv.modelsCache.length}) --</option>${pv.modelsCache.map(m => `<option value="${escapeHtml(m)}" ${m === pv.model ? 'selected' : ''}>${escapeHtml(m)}</option>`).join('')}</select>` : ''}
        ${pv.id !== state.activeProviderId ? `<button class="btn btn-ghost btn-sm" onclick="selectProvider('${pv.id}')">启用此节点</button>` : ''}
      </div>`).join('');
  }
}

async function fetchProviderModels(id, btn) {
  const pv = state.providers.find(x => x.id === id);
  if (!pv || !pv.baseUrl || !pv.apiKey) return alert('请先填写 Base URL 和 API Key 哦~');
  const oldText = btn.textContent; btn.textContent = '⏳...';
  try {
    const res = await fetch(pv.baseUrl.replace(/\/+$/, '') + '/models', { headers: { 'Authorization': `Bearer ${pv.apiKey}` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = (data.data || []).map(x => x.id).filter(Boolean).sort();
    if (!list.length) throw new Error('未返回模型列表');
    pv.modelsCache = list;
    saveState(); renderSettingsTabs();
  } catch (e) { alert(`拉取失败：${e.message}`); btn.textContent = oldText; }
}

async function testProvider(id, btn) {
  const pv = state.providers.find(x => x.id === id);
  if (!pv || !pv.baseUrl || !pv.apiKey) return alert('请先填写 Base URL 和 API Key 哦~');
  const t0 = performance.now(); btn.textContent = '⏳...';
  try {
    const res = await fetch(pv.baseUrl.replace(/\/+$/, '') + '/models', { headers: { 'Authorization': `Bearer ${pv.apiKey}` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ms = Math.round(performance.now() - t0);
    btn.textContent = `✓ ${ms}ms`;
  } catch (e) { btn.textContent = '✕ 失败'; alert(`连接测试失败：${e.message}`); }
}

function selectProvider(id) { state.activeProviderId = id; saveState(); renderSettingsTabs(); renderChatHeader(); }
function updateProvider(id, k, v) { const pv = state.providers.find(x => x.id === id); if (pv) pv[k] = v; saveState(); renderChatHeader(); }
function addProvider() { const id = 'pv_' + Date.now(); state.providers.push({ id, name: '新 API 节点', baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini', modelsCache: [] }); state.activeProviderId = id; saveState(); renderSettingsTabs(); renderChatHeader(); }
function deleteProvider(id) { if (state.providers.length <= 1) return; state.providers = state.providers.filter(p => p.id !== id); if (state.activeProviderId === id) state.activeProviderId = state.providers[0].id; saveState(); renderSettingsTabs(); renderChatHeader(); }
function addRegexRule() { const name = prompt('规则名称：', '新正则美化'), pattern = prompt('匹配正则：'), replacement = prompt('替换为 HTML：', '<span class="rp-action">$1</span>'); if (!name || !pattern) return; state.regexRules.push({ id: 'rx_' + Date.now(), name, pattern, replacement: replacement || '$1', enabled: true }); saveState(); renderSettingsTabs(); renderMessages(false); }
function toggleRegex(id) { const r = state.regexRules.find(x => x.id === id); if (r) r.enabled = !r.enabled; saveState(); renderMessages(false); }
function deleteRegex(id) { state.regexRules = state.regexRules.filter(r => r.id !== id); saveState(); renderSettingsTabs(); renderMessages(false); }

window.addEventListener('DOMContentLoaded', initApp);
