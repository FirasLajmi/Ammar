// Floating Bottom-Right Live Chat Widget (Shared across index.html & expert.html)
let liveChatOpen = false;
let liveChatExpertId = "hamdi";
let lastRenderedTabsSig = "";
let pendingPrefillText = "";

const SENIOR_QUICK_PROMPTS = [
  "أبي تنظيف وصيانة المسبح",
  "أبي صيانة أو غسيل المكيف",
  "الغسالة فيها عطل أو ما تعصر",
  "أبي موعد زيارة اليوم"
];

function initLiveChatWidget() {
  if (document.getElementById("ammarsLiveChatRoot")) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get("id")) {
    liveChatExpertId = params.get("id");
  }

  const root = document.createElement("div");
  root.id = "ammarsLiveChatRoot";
  root.className = "live-chat-root";
  root.innerHTML = `
    <div class="live-chat-window" id="liveChatWindow" hidden>
      <div class="lc-header">
        <div class="lc-header-top">
          <div style="display:flex;align-items:center;gap:0.55rem;">
            <span class="live-dot"></span>
            <div>
              <strong style="font-size:0.98rem;display:block;line-height:1.25;">تحدث مع الخبير مباشرة</strong>
              <span id="lcResponseHint" style="font-size:0.78rem;color:#e2e8f0;">متصل الآن في الكويت</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.35rem;">
            <button type="button" class="lc-close-btn" id="lcEditProfileBtn" title="تغيير الاسم أو الرقم" hidden style="width:auto;padding:0 0.55rem;font-size:0.75rem;">تعديل بياناتي</button>
            <button type="button" class="lc-close-btn" id="lcCloseBtn" aria-label="إغلاق المحادثة">✕</button>
          </div>
        </div>

        <div class="lc-expert-tabs" id="lcExpertTabs"></div>
      </div>

      <div class="lc-body" id="lcMessagesArea"></div>

      <div class="lc-typing" id="lcTypingBar" hidden>
        <span class="typing-dots"><i></i><i></i><i></i></span>
        <span id="lcTypingText">يكتب الآن...</span>
      </div>

      <form class="lc-client-setup" id="lcIdentityForm" hidden>
        <div style="font-size:0.88rem;font-weight:800;margin-bottom:0.45rem;color:var(--ink);">
          اكتب اسمك ورقم هاتفك لنرد عليك فوراً (بدون كلمة مرور):
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45rem;margin-bottom:0.5rem;">
          <input type="text" id="lcClientName" placeholder="الاسم الكريم" required />
          <input type="tel" id="lcClientPhone" placeholder="رقم الهاتف (مثال: 99887766)" required />
        </div>
        <button type="submit" class="btn btn-primary btn-sm full-width">ابدأ المحادثة الآن</button>
      </form>

      <div class="lc-quick-prompts" id="lcQuickPromptsBar" hidden>
        ${SENIOR_QUICK_PROMPTS.map(
          (q) => `<button type="button" class="lc-qp-chip" data-qp="${escapeText(q)}">${escapeText(q)}</button>`
        ).join("")}
      </div>

      <form class="lc-composer" id="lcComposerForm">
        <button type="button" class="lc-voice-btn" id="lcVoiceBtn" title="تحدث بصوتك لكتابة الرسالة">🎤</button>
        <input type="text" id="lcMessageInput" placeholder="اكتب رسالتك هنا أو اختر من الأعلى..." autocomplete="off" required />
        <button type="submit" class="lc-send-btn" aria-label="إرسال">إرسال</button>
      </form>
    </div>

    <button type="button" class="live-chat-launcher" id="liveChatLauncher">
      <span class="live-dot"></span>
      <span class="lc-launcher-label">💬 اسأل خبيراً الآن</span>
      <span class="lc-unread-badge" id="lcUnreadBadge" hidden>0</span>
    </button>
  `;

  document.body.appendChild(root);

  document.getElementById("liveChatLauncher").addEventListener("click", () => {
    toggleLiveChat(!liveChatOpen);
  });

  document.getElementById("lcCloseBtn").addEventListener("click", () => {
    toggleLiveChat(false);
  });

  document.getElementById("lcEditProfileBtn").addEventListener("click", () => {
    const prof = getClientProfile();
    localStorage.removeItem(STORAGE_KEYS.CLIENT_PROFILE);
    renderLiveChatUI();
    if (prof) {
      document.getElementById("lcClientName").value = prof.name || "";
      document.getElementById("lcClientPhone").value = prof.phone || "";
    }
  });

  document.getElementById("lcIdentityForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("lcClientName").value.trim();
    const phone = document.getElementById("lcClientPhone").value.trim();
    if (!name || !phone) return;
    saveClientProfile({ name, phone });
    renderLiveChatUI();
    const msgInput = document.getElementById("lcMessageInput");
    if (msgInput) {
      if (pendingPrefillText) {
        msgInput.value = pendingPrefillText;
        pendingPrefillText = "";
      }
      msgInput.focus();
    }
  });

  document.getElementById("lcQuickPromptsBar").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-qp]");
    if (!chip) return;
    const input = document.getElementById("lcMessageInput");
    if (input) {
      input.value = chip.dataset.qp;
      document.getElementById("lcComposerForm")?.requestSubmit();
    }
  });

  setupVoiceDictation();

  document.getElementById("lcComposerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const profile = getClientProfile();
    if (!profile) {
      renderLiveChatUI();
      return;
    }
    const input = document.getElementById("lcMessageInput");
    const text = input.value.trim();
    if (!text) return;

    sendLiveClientMessage({
      expertId: liveChatExpertId,
      clientName: profile.name,
      clientPhone: profile.phone,
      text
    });

    input.value = "";
    renderLiveChatUI(true);

    const exp = getExpertById(liveChatExpertId);
    const typingBar = document.getElementById("lcTypingBar");
    const typingText = document.getElementById("lcTypingText");
    if (typingBar && typingText) {
      typingText.textContent = `تم إرسال رسالتك إلى ${exp.name} — سيرد عليك خلال دقائق...`;
      typingBar.hidden = false;
      setTimeout(() => {
        if (typingBar) typingBar.hidden = true;
      }, 3500);
    }
  });

  renderLiveChatUI();

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEYS.THREADS || e.key === STORAGE_KEYS.EXPERTS) {
      renderLiveChatUI(true);
    }
  });

  setInterval(() => {
    renderLiveChatUI(false);
  }, 1800);
}

function setupVoiceDictation() {
  const voiceBtn = document.getElementById("lcVoiceBtn");
  if (!voiceBtn) return;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    voiceBtn.hidden = true;
    return;
  }

  const recognition = new SpeechRec();
  recognition.lang = "ar-KW";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  voiceBtn.addEventListener("click", () => {
    try {
      voiceBtn.classList.add("recording");
      voiceBtn.textContent = "⏺";
      recognition.start();
    } catch {
      voiceBtn.classList.remove("recording");
      voiceBtn.textContent = "🎤";
    }
  });

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    const input = document.getElementById("lcMessageInput");
    if (input && transcript) {
      input.value = (input.value ? input.value + " " : "") + transcript;
      input.focus();
    }
  };

  recognition.onend = recognition.onerror = () => {
    voiceBtn.classList.remove("recording");
    voiceBtn.textContent = "🎤";
  };
}

function openLiveChatWith(expertId = "hamdi", prefillText = "") {
  if (expertId) liveChatExpertId = expertId;
  if (prefillText) pendingPrefillText = prefillText;
  toggleLiveChat(true);
  renderLiveChatUI(true);
  const input = document.getElementById("lcMessageInput");
  if (input && getClientProfile() && prefillText) {
    input.value = prefillText;
    pendingPrefillText = "";
    input.focus();
  }
}

function toggleLiveChat(open) {
  liveChatOpen = open;
  const win = document.getElementById("liveChatWindow");
  if (win) win.hidden = !open;
  if (open) {
    markClientThreadRead();
    renderLiveChatUI(true);
  }
}

function markClientThreadRead() {
  const profile = getClientProfile();
  if (!profile) return;
  const threads = getThreads();
  let changed = false;
  const cleanPhone = profile.phone.replace(/\s+/g, "");
  threads.forEach((t) => {
    if (t.clientPhone.replace(/\s+/g, "") === cleanPhone && t.unreadByClient) {
      t.unreadByClient = false;
      changed = true;
    }
  });
  if (changed) saveThreads(threads);
}

function renderLiveChatUI(scrollToBottom = false) {
  const experts = getExperts();
  const profile = getClientProfile();
  const threads = getThreads();

  const badge = document.getElementById("lcUnreadBadge");
  if (badge) {
    let unread = 0;
    if (profile) {
      const cleanPhone = profile.phone.replace(/\s+/g, "");
      unread = threads.filter(
        (t) => t.clientPhone.replace(/\s+/g, "") === cleanPhone && t.unreadByClient
      ).length;
    }
    badge.hidden = unread === 0;
    badge.textContent = String(unread);
  }

  // Only re-render expert tabs if selection or expert names changed (prevents swallowing clicks!)
  const tabsEl = document.getElementById("lcExpertTabs");
  if (tabsEl) {
    const tabsSig = liveChatExpertId + "|" + experts.map((e) => e.id + ":" + e.name).join(",");
    if (tabsSig !== lastRenderedTabsSig) {
      lastRenderedTabsSig = tabsSig;
      tabsEl.innerHTML = experts
        .map(
          (e) => `
          <button type="button" class="lc-exp-tab ${e.id === liveChatExpertId ? "active" : ""}" data-lc-exp="${escapeText(e.id)}">
            <img src="${escapeText(e.avatar)}" alt="${escapeText(e.name)}" />
            <span>${escapeText(e.name.split(" ")[0])}</span>
          </button>
        `
        )
        .join("");

      tabsEl.querySelectorAll("[data-lc-exp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          liveChatExpertId = btn.dataset.lcExp;
          renderLiveChatUI(true);
        });
      });
    }
  }

  const activeExp = getExpertById(liveChatExpertId);
  const hintEl = document.getElementById("lcResponseHint");
  if (hintEl && activeExp) {
    hintEl.textContent = `${activeExp.name} • ${activeExp.online === false ? "يرد قريباً" : activeExp.responseTime || "متصل الآن"}`;
  }

  const setupForm = document.getElementById("lcIdentityForm");
  const composerForm = document.getElementById("lcComposerForm");
  const qpBar = document.getElementById("lcQuickPromptsBar");
  const editProfBtn = document.getElementById("lcEditProfileBtn");

  if (setupForm && composerForm) {
    setupForm.hidden = Boolean(profile);
    composerForm.hidden = !Boolean(profile);
    if (qpBar) qpBar.hidden = !Boolean(profile);
    if (editProfBtn) editProfBtn.hidden = !Boolean(profile);
  }

  const area = document.getElementById("lcMessagesArea");
  if (!area) return;

  let activeThread = null;
  if (profile) {
    const cleanPhone = profile.phone.replace(/\s+/g, "");
    activeThread = threads.find(
      (t) => t.expertId === liveChatExpertId && t.clientPhone.replace(/\s+/g, "") === cleanPhone
    );
    if (liveChatOpen && activeThread && activeThread.unreadByClient) {
      activeThread.unreadByClient = false;
      saveThreads(threads);
    }
  }

  const welcomeMsg = `أهلاً بك في AMMARS الكويت. معك ${activeExp.name}، كيف أقدر أساعدك اليوم؟`;
  const welcomeHtml = `
    <div class="lc-bubble lc-bubble-expert">
      <div class="lc-bubble-author">${escapeText(activeExp.name)}</div>
      <div>أهلاً بك في <strong>AMMARS الكويت</strong>. معك ${escapeText(activeExp.name)}، كيف أقدر أساعدك اليوم؟</div>
      <div class="lc-bubble-time">
        <span>متصل الآن</span>
        <button type="button" class="lc-qp-chip" style="min-height:28px;padding:0.1rem 0.5rem;font-size:0.74rem;" onclick="speakArabicText('${escapeText(welcomeMsg)}')">🔊 استمع</button>
      </div>
    </div>
  `;

  const msgsHtml = (activeThread?.messages || [])
    .map((m) => {
      const isClient = m.sender === "client";
      return `
        <div class="lc-bubble ${isClient ? "lc-bubble-client" : "lc-bubble-expert"}">
          ${!isClient ? `<div class="lc-bubble-author">${escapeText(activeExp.name)}</div>` : ""}
          <div>${escapeText(m.text)}</div>
          <div class="lc-bubble-time">
            <span>${escapeText(m.time)}</span>
            ${
              !isClient
                ? `<button type="button" class="lc-qp-chip" style="min-height:28px;padding:0.1rem 0.5rem;font-size:0.74rem;" onclick="speakArabicText('${escapeText(m.text)}')">🔊 استمع</button>`
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");

  const combined = welcomeHtml + msgsHtml;
  if (area.dataset.lastHtml !== combined) {
    area.innerHTML = combined;
    area.dataset.lastHtml = combined;
    area.scrollTop = area.scrollHeight;
  } else if (scrollToBottom) {
    area.scrollTop = area.scrollHeight;
  }
}

document.addEventListener("DOMContentLoaded", initLiveChatWidget);
