const STORAGE_KEYS = {
  EXPERTS: "ammars_kw_experts_v4",
  THREADS: "ammars_kw_threads_v4",
  BOOKINGS: "ammars_kw_bookings_v4",
  REVIEWS: "ammars_kw_reviews_v4",
  SESSION: "ammars_kw_session_v4",
  CLIENT_PROFILE: "ammars_kw_client_v4",
  A11Y_PREFS: "ammars_kw_a11y_v4"
};

const KUWAIT_GOVERNORATES = [
  "مدينة الكويت (العاصمة)",
  "حولي",
  "السالمية",
  "الفروانية",
  "الجهراء",
  "الأحمدي",
  "مبارك الكبير"
];

const DEFAULT_ASSETS = {
  bilel: "bilel.svg",
  hamdi: "hamdi.svg",
  iskander: "iskander.svg"
};

const DEFAULT_EXPERTS = [
  {
    id: "hamdi",
    name: "حمدي عمار",
    role: "فني صيانة وتنظيف المسابح ومعالجة المياه",
    years: 8,
    online: true,
    responseTime: "متوسط الرد: 8 دقائق",
    areas: ["مدينة الكويت (العاصمة)", "حولي", "السالمية", "الفروانية"],
    avatar: DEFAULT_ASSETS.hamdi,
    bio: "متخصص في صيانة وتنظيف المسابح في الكويت، إصلاح المضخات والفلاتر والإنارة المائية، وضبط توازن ونقاء مياه المسبح طوال العام.",
    skills: [
      "تنظيف وتعقيم المسابح وإزالة الشوائب والطحالب",
      "صيانة وإصلاح مضخات وفلاتر المسبح والإنارة المائية",
      "فحص وضبط توازن ونقاء مياه المسبح بانتظام",
      "صيانة دورية للمسابح المنزلية والديوانيات"
    ],
    works: [
      {
        id: "w-hamdi-1",
        title: "تنظيف وصيانة مسبح منزلي في حولي",
        area: "حولي",
        metric: "مياه صافية 100%",
        before: "تعكّر في مياه المسبح وضعف ضخ الفلتر مع تراكم شوائب.",
        after: "تنظيف شامل للمسبح وصيانة الفلتر والمضخة وعودة المياه صافية ونظيفة."
      },
      {
        id: "w-hamdi-2",
        title: "إصلاح مضخة وتنظيف مسبح في السالمية",
        area: "السالمية",
        metric: "تشغيل مستقر وآمن",
        before: "توقف مضخة المسبح وارتفاع نسبة الشوائب في الحوض.",
        after: "إصلاح المضخة وتنظيف القاع والجدران وضبط نقاء المياه."
      }
    ]
  },
  {
    id: "bilel",
    name: "بلال عمار",
    role: "فني التكييف والتبريد وصيانة الوحدات",
    years: 7,
    online: true,
    responseTime: "متوسط الرد: 10 دقائق",
    areas: ["مدينة الكويت (العاصمة)", "الجهراء", "الأحمدي", "مبارك الكبير"],
    avatar: DEFAULT_ASSETS.bilel,
    bio: "خبرة ميدانية في كل ما يخص التكييف في الكويت: غسيل وتنظيف المكيفات، شحن الغاز، إصلاح تسريب المياه، وصيانة الوحدات المركزية والسبليت.",
    skills: [
      "غسيل وتنظيف وحدات التكييف الداخلية والخارجية",
      "إصلاح ضعف التبريد وشحن غاز التكييف وفحص التسريب",
      "معالجة تنقيط وتسريب مياه المكيفات داخل الغرف",
      "صيانة دورية للمكيفات قبل وبعد فصل الصيف"
    ],
    works: [
      {
        id: "w-bilel-1",
        title: "صيانة وغسيل مكيفات في مدينة الكويت",
        area: "مدينة الكويت (العاصمة)",
        metric: "تبريد مثالي بدون تنقيط",
        before: "ضعف تبريد واضح وتنقيط ماء من الوحدة الداخلية.",
        after: "غسيل شامل وتسليك مجرى التصريف وضبط كفاءة التبريد."
      }
    ]
  },
  {
    id: "iskander",
    name: "إسكندر",
    role: "فني تصليح غسالات الملابس وصيانة الأعطال",
    years: 6,
    online: true,
    responseTime: "متوسط الرد: 7 دقائق",
    areas: ["السالمية", "حولي", "الفروانية", "الجهراء"],
    avatar: DEFAULT_ASSETS.iskander,
    bio: "متخصص في تصليح غسالات الملابس الأوتوماتيك والعادية، حل مشاكل عدم العصر أو عدم تصريف المياه، وصيانة الموتور والاهتزاز والحساسات.",
    skills: [
      "تصليح غسالات الملابس التي لا تعصر أو لا تصرف الماء",
      "معالجة صوت الغسالة العالي والاهتزاز أو توقف البرنامج",
      "تبديل القطع التالفة وفحص مضخة التصريف والموتور",
      "فحص وضبط الغسالة في المنزل بسرعة وأمان"
    ],
    works: [
      {
        id: "w-iskander-1",
        title: "تصليح غسالة ملابس أوتوماتيك في الفروانية",
        area: "الفروانية",
        metric: "تشغيل كامل وعصر سليم",
        before: "الغسالة تتوقف أثناء الدورة ولا تصرف الماء أو تعصر.",
        after: "إصلاح نظام التصريف والعصر وعودة الغسالة للعمل بسلاسة."
      }
    ]
  }
];

const DEFAULT_SERVICES = [
  {
    id: "srv-pool",
    icon: "🏊",
    category: "pools",
    title: "تنظيف وصيانة المسابح ومعالجة المياه",
    techLabel: "تنظيف أحواض • مضخات وفلاتر • نقاء المياه",
    expertId: "hamdi",
    duration: "زيارة 60 – 90 دقيقة",
    warranty: "ضمان على الصيانة",
    desc: "ننظف المسبح ونزيل الشوائب، ونفحص المضخة والفلتر ونضبط صفاء ونقاء المياه ليظل المسبح جاهزاً ومريحاً."
  },
  {
    id: "srv-ac",
    icon: "❄️",
    category: "ac",
    title: "صيانة وغسيل التكييف وكل ما يخص التبريد",
    techLabel: "غسيل وحدات • شحن غاز • معالجة التسريب",
    expertId: "bilel",
    duration: "زيارة 60 – 90 دقيقة",
    warranty: "ضمان على العمل",
    desc: "نصلّح ضعف التبريد، نغسل المكيفات ونعالج تنقيط المياه وشحن الغاز وكل أعطال التكييف في المنازل والمكاتب."
  },
  {
    id: "srv-washer",
    icon: "🧺",
    category: "washer",
    title: "تصليح غسالات الملابس وصيانة الأعطال",
    techLabel: "غسالات أوتوماتيك وعادية • تصريف وعصر",
    expertId: "iskander",
    duration: "فحص منزلي فوري",
    warranty: "ضمان على القطع والتركيب",
    desc: "نصلّح غسالات الملابس إذا كانت لا تعصر أو لا تصرف المياه أو تصدر صوتاً مرتفعاً أو تتوقف أثناء التشغيل."
  },
  {
    id: "srv-ac-pool-combo",
    icon: "🛠️",
    category: "maintenance",
    title: "صيانة دورية للمسابح والتكييف والغسالات",
    techLabel: "زيارات وقائية • فحص شامل للمنزل",
    expertId: "hamdi",
    duration: "زيارة مجدولة حسب الطلب",
    warranty: "متابعة مستمرة",
    desc: "نوفر صيانة وفحصاً دورياً للمسابح والتكييف وغسالات الملابس لتفادي الأعطال المفاجئة والحفاظ على كفاءة الأجهزة."
  }
];

const DEFAULT_THREADS = [
  {
    id: "CHAT-101",
    expertId: "hamdi",
    clientName: "بو فهد العتيبي",
    clientPhone: "99887766",
    bookingRef: "BK-501",
    unreadByExpert: false,
    unreadByClient: false,
    updatedAt: "10:18 ص",
    messages: [
      {
        id: "m1",
        sender: "client",
        text: "السلام عليكم أستاذ حمدي، نبي تنظيف وصيانة لمسبح البيت في حولي وفحص الفلتر، متى تقدرون تمرون؟",
        time: "10:15 ص"
      },
      {
        id: "m2",
        sender: "expert",
        text: "وعليكم السلام حياك الله بو فهد، أبشر. متاح اليوم الساعة 5 مساءً للمعاينة في حولي.",
        time: "10:18 ص"
      }
    ]
  },
  {
    id: "CHAT-102",
    expertId: "bilel",
    clientName: "نورة المطيري",
    clientPhone: "66554433",
    bookingRef: "",
    unreadByExpert: true,
    unreadByClient: false,
    updatedAt: "01:40 م",
    messages: [
      {
        id: "m3",
        sender: "client",
        text: "مرحباً بلال، عندنا مكيف في مدينة الكويت يقطّر ماء وتبريده ضعيف، متى تقدرون تجون تشوفونه؟",
        time: "01:40 م"
      }
    ]
  }
];

const DEFAULT_BOOKINGS = [
  {
    id: "BK-501",
    expertId: "hamdi",
    clientName: "بو فهد العتيبي",
    phone: "99887766",
    area: "حولي",
    service: "تنظيف وصيانة المسابح ومعالجة المياه",
    status: "قيد المتابعة",
    createdAt: "اليوم"
  },
  {
    id: "BK-502",
    expertId: "iskander",
    clientName: "مشاري الدوسري",
    phone: "55443322",
    area: "السالمية",
    service: "تصليح غسالات الملابس وصيانة الأعطال",
    status: "جديد",
    createdAt: "اليوم"
  }
];

const DEFAULT_REVIEWS = [
  {
    id: "REV-1",
    clientName: "بو طارق الصباح",
    area: "السالمية",
    expertId: "hamdi",
    rating: 5,
    service: "تنظيف وصيانة المسابح",
    comment: "شغل نظيف ومرتب جداً. نظّفوا المسبح وضبطوا الفلتر والمياه صارت صافية وممتازة.",
    date: "منذ 3 أيام"
  },
  {
    id: "REV-2",
    clientName: "شركة الديرة للتجارة",
    area: "مدينة الكويت (العاصمة)",
    expertId: "bilel",
    rating: 5,
    service: "صيانة وغسيل التكييف",
    comment: "الأستاذ بلال ضبط لنا التكييف وأنهى التنقيط وصار التبريد ممتاز. التزام بالمواعيد وأخلاق عالية.",
    date: "منذ أسبوع"
  },
  {
    id: "REV-3",
    clientName: "عبدالله الرشيدي",
    area: "الجهراء",
    expertId: "iskander",
    rating: 5,
    service: "تصليح غسالات الملابس",
    comment: "إسكندر فاهم شغله صح. صلّح غسالة الملابس ورجعت تعصر وتشتغل تمام. أنصح بالتعامل معهم بقوة.",
    date: "منذ أسبوعين"
  }
];

const MEMORY_STORE = {};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function localGet(key) {
  try {
    const val = window.localStorage.getItem(key);
    if (val !== null) return val;
  } catch (err) {
    // Fallback to in-memory storage if localStorage is restricted
  }
  return Object.prototype.hasOwnProperty.call(MEMORY_STORE, key) ? MEMORY_STORE[key] : null;
}

function localSet(key, value) {
  const serialized = JSON.stringify(value);
  MEMORY_STORE[key] = serialized;
  try {
    window.localStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    console.warn("Using memory fallback for storage:", err);
    return true;
  }
}


/* ---------- Server-backed persistence (shared across refreshes, devices and people) ---------- */
const SHARED_KEYS = [STORAGE_KEYS.EXPERTS, STORAGE_KEYS.THREADS, STORAGE_KEYS.BOOKINGS, STORAGE_KEYS.REVIEWS];
const REMOTE = { on: false, rev: 0, pending: {} };
const CACHE = {};

function authHeaders() {
  try {
    const s = JSON.parse(localGet(STORAGE_KEYS.SESSION) || "null");
    return s && s.token ? { Authorization: "Bearer " + s.token } : {};
  } catch { return {}; }
}

(function bootRemote() {
  if (location.protocol === "file:") return;
  try {
    const x = new XMLHttpRequest();
    x.open("GET", "/api/db", false);
    x.send();
    if (x.status === 200) {
      const d = JSON.parse(x.responseText);
      Object.assign(CACHE, d.kv);
      REMOTE.rev = d.rev;
      REMOTE.on = true;
    }
  } catch (err) { /* no server: fall back to browser storage */ }
})();

function pushRemote(key) {
  // Profiles can only be saved by logged-in staff; visitors just keep the defaults in memory.
  if (key === STORAGE_KEYS.EXPERTS && !authHeaders().Authorization) return;
  REMOTE.pending[key] = (REMOTE.pending[key] || 0) + 1;
  fetch("/api/db/" + key, { method: "PUT", headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()), body: CACHE[key] })
    .then((r) => {
      if (r.status === 401 && key === STORAGE_KEYS.EXPERTS) {
        alert("انتهت الجلسة، يرجى تسجيل الدخول من جديد.");
        clearSession();
        location.reload();
      }
      return r.ok ? r.json() : null;
    })
    .then((res) => { if (res && REMOTE.pending[key] === 1) CACHE[key] = res.value; })
    .catch(() => {})
    .finally(() => { REMOTE.pending[key]--; });
}

function deleteRemoteItem(key, id) {
  if (!REMOTE.on) return;
  fetch("/api/delete", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()), body: JSON.stringify({ key, id }) }).catch(() => {});
}

function safeGetStorage(key) {
  if (REMOTE.on && SHARED_KEYS.includes(key)) return Object.prototype.hasOwnProperty.call(CACHE, key) ? CACHE[key] : null;
  return localGet(key);
}

function safeSetStorage(key, value) {
  if (REMOTE.on && SHARED_KEYS.includes(key)) {
    CACHE[key] = JSON.stringify(value);
    pushRemote(key);
    return true;
  }
  return localSet(key, value);
}

if (REMOTE.on) {
  setInterval(async () => {
    try {
      const d = await (await fetch("/api/db?rev=" + REMOTE.rev, { cache: "no-store" })).json();
      if (d.same) return;
      REMOTE.rev = d.rev;
      SHARED_KEYS.forEach((k) => {
        if (REMOTE.pending[k] || d.kv[k] === undefined || d.kv[k] === CACHE[k]) return;
        CACHE[k] = d.kv[k];
        window.dispatchEvent(new StorageEvent("storage", { key: k }));
      });
    } catch (err) { /* offline: try again next tick */ }
  }, 2000);
}

function safeRemoveStorage(key) {
  delete MEMORY_STORE[key];
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    // Ignore
  }
}

function getValidatedArray(key, fallbackDefault) {
  const raw = safeGetStorage(key);
  if (!raw) {
    const fresh = deepClone(fallbackDefault);
    safeSetStorage(key, fresh);
    return fresh;
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch (err) {
    // Fall through to reset
  }
  const fresh = deepClone(fallbackDefault);
  safeSetStorage(key, fresh);
  return fresh;
}

function getExperts() {
  return getValidatedArray(STORAGE_KEYS.EXPERTS, DEFAULT_EXPERTS);
}

function saveExperts(experts) {
  return safeSetStorage(STORAGE_KEYS.EXPERTS, Array.isArray(experts) ? experts : DEFAULT_EXPERTS);
}

function getExpertById(id) {
  const experts = getExperts();
  return experts.find((e) => e.id === id) || experts[0];
}

function getThreads() {
  return getValidatedArray(STORAGE_KEYS.THREADS, DEFAULT_THREADS);
}

function saveThreads(threads) {
  return safeSetStorage(STORAGE_KEYS.THREADS, Array.isArray(threads) ? threads : DEFAULT_THREADS);
}

function getBookings() {
  return getValidatedArray(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
}

function saveBookings(bookings) {
  return safeSetStorage(STORAGE_KEYS.BOOKINGS, Array.isArray(bookings) ? bookings : DEFAULT_BOOKINGS);
}

function getReviews() {
  return getValidatedArray(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
}

function saveReviews(reviews) {
  return safeSetStorage(STORAGE_KEYS.REVIEWS, Array.isArray(reviews) ? reviews : DEFAULT_REVIEWS);
}

function getClientProfile() {
  const raw = safeGetStorage(STORAGE_KEYS.CLIENT_PROFILE);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function saveClientProfile(profile) {
  safeSetStorage(STORAGE_KEYS.CLIENT_PROFILE, profile);
}

function getSession() {
  const raw = safeGetStorage(STORAGE_KEYS.SESSION);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function setSession(sessionObj) {
  safeSetStorage(STORAGE_KEYS.SESSION, sessionObj);
}

function clearSession() {
  safeRemoveStorage(STORAGE_KEYS.SESSION);
}

function resetKuwaitDemoData() {
  if (REMOTE.on) {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/reset", false);
    Object.entries(authHeaders()).forEach(([h, v]) => x.setRequestHeader(h, v));
    x.send();
    if (x.status !== 200) { alert("الاستعادة متاحة للمدير العام فقط."); return; }
    clearSession();
    location.reload();
    return;
  }
  safeSetStorage(STORAGE_KEYS.EXPERTS, DEFAULT_EXPERTS);
  safeSetStorage(STORAGE_KEYS.THREADS, DEFAULT_THREADS);
  safeSetStorage(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
  safeSetStorage(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
  clearSession();
}

function escapeText(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nowKuwaitTime() {
  return new Date().toLocaleTimeString("ar-KW", { hour: "2-digit", minute: "2-digit" });
}

function sendLiveClientMessage({ expertId, clientName, clientPhone, bookingRef = "", text }) {
  const threads = getThreads();
  const cleanPhone = clientPhone.replace(/\s+/g, "").trim();
  const timeStr = nowKuwaitTime();

  let thread = threads.find(
    (t) => t.expertId === expertId && t.clientPhone.replace(/\s+/g, "") === cleanPhone
  );

  if (!thread) {
    thread = {
      id: "CHAT-" + Math.floor(100 + Math.random() * 900),
      expertId,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      bookingRef: bookingRef.trim(),
      unreadByExpert: true,
      unreadByClient: false,
      updatedAt: timeStr,
      messages: []
    };
    threads.unshift(thread);
  } else {
    thread.clientName = clientName.trim() || thread.clientName;
    if (bookingRef.trim()) thread.bookingRef = bookingRef.trim();
    thread.unreadByExpert = true;
    thread.updatedAt = timeStr;
    const idx = threads.indexOf(thread);
    if (idx > 0) {
      threads.splice(idx, 1);
      threads.unshift(thread);
    }
  }

  thread.messages.push({
    id: "m-" + Date.now(),
    sender: "client",
    text: text.trim(),
    time: timeStr
  });

  saveThreads(threads);
  playNotifyBeep(740);
  return thread;
}

function sendLiveExpertReply(threadId, text) {
  const threads = getThreads();
  const thread = threads.find((t) => t.id === threadId);
  if (!thread || !text.trim()) return null;

  const timeStr = nowKuwaitTime();
  thread.messages.push({
    id: "m-" + Date.now(),
    sender: "expert",
    text: text.trim(),
    time: timeStr
  });
  thread.unreadByExpert = false;
  thread.unreadByClient = true;
  thread.updatedAt = timeStr;

  saveThreads(threads);
  playNotifyBeep(880);
  return thread;
}

function createBookingRecord({ expertId, clientName, phone, area, service }) {
  const bookings = getBookings();
  const newBooking = {
    id: "BK-" + Math.floor(100 + Math.random() * 900),
    expertId,
    clientName: clientName.trim(),
    phone: phone.trim(),
    area: area.trim(),
    service: service.trim(),
    status: "جديد",
    createdAt: "اليوم"
  };
  bookings.unshift(newBooking);
  saveBookings(bookings);
  playNotifyBeep(660);
  return newBooking;
}

function createReviewRecord({ clientName, area, expertId, rating, service, comment }) {
  const reviews = getReviews();
  const newReview = {
    id: "REV-" + Date.now(),
    clientName: clientName.trim(),
    area: area.trim(),
    expertId,
    rating: Math.min(5, Math.max(1, parseInt(rating, 10) || 5)),
    service: service.trim() || "خدمة فنية",
    comment: comment.trim(),
    date: "الآن"
  };
  reviews.unshift(newReview);
  saveReviews(reviews);
  return newReview;
}

function compressImageToDataURL(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function playNotifyBeep(freq = 740) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Ignore audio restrictions
  }
}

/* =========================================================
   SENIOR ACCESSIBILITY & VOICE ASSISTANT HELPERS
   ========================================================= */
function getA11yPrefs() {
  const raw = safeGetStorage(STORAGE_KEYS.A11Y_PREFS);
  if (!raw) return { fontSize: "normal", highContrast: false, simpleMode: false };
  try {
    return Object.assign({ fontSize: "normal", highContrast: false, simpleMode: false }, JSON.parse(raw));
  } catch {
    return { fontSize: "normal", highContrast: false, simpleMode: false };
  }
}

function saveA11yPrefs(prefs) {
  safeSetStorage(STORAGE_KEYS.A11Y_PREFS, prefs);
  applyA11yPrefs();
}

function applyA11yPrefs() {
  const prefs = getA11yPrefs();
  const root = document.documentElement;
  root.classList.remove("font-large", "font-xlarge", "high-contrast", "simple-mode");
  if (prefs.fontSize === "large") root.classList.add("font-large");
  if (prefs.fontSize === "xlarge") root.classList.add("font-xlarge");
  if (prefs.highContrast) root.classList.add("high-contrast");
  if (prefs.simpleMode) root.classList.add("simple-mode");

  document.querySelectorAll("[data-a11y-font]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.a11yFont === prefs.fontSize);
  });
  const hcBtn = document.getElementById("a11yHighContrastBtn");
  if (hcBtn) hcBtn.classList.toggle("active", Boolean(prefs.highContrast));
  const smBtn = document.getElementById("a11ySimpleModeBtn");
  if (smBtn) smBtn.classList.toggle("active", Boolean(prefs.simpleMode));
}

function speakArabicText(text, triggerBtn = null) {
  if (!("speechSynthesis" in window)) {
    alert("متصفحك لا يدعم القراءة الصوتية التلقائية.");
    return;
  }
  const wasSpeaking = window.speechSynthesis.speaking;
  window.speechSynthesis.cancel();
  document.querySelectorAll(".a11y-btn-speak.speaking").forEach((b) => b.classList.remove("speaking"));

  if (wasSpeaking && triggerBtn && triggerBtn.dataset.speaking === "1") {
    triggerBtn.dataset.speaking = "0";
    return;
  }

  const cleanText = String(text || "").replace(/\s+/g, " ").trim();
  if (!cleanText) return;

  const utter = new SpeechSynthesisUtterance(cleanText);
  const voices = window.speechSynthesis.getVoices();
  const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar"));
  if (arVoice) utter.voice = arVoice;
  utter.lang = "ar-SA";
  utter.rate = 0.92; // Slightly slower, clearer pace for seniors

  if (triggerBtn) {
    triggerBtn.classList.add("speaking");
    triggerBtn.dataset.speaking = "1";
  }

  utter.onend = utter.onerror = () => {
    if (triggerBtn) {
      triggerBtn.classList.remove("speaking");
      triggerBtn.dataset.speaking = "0";
    }
  };

  window.speechSynthesis.speak(utter);
}

