let currentAdminTab = "inbox";
let selectedThreadId = null;
let bookingStatusFilter = "all";
let bookingSearchQuery = "";
let reviewExpertFilter = "all";
let lastInboxSignature = "";

const QUICK_TEMPLATES = [
  "وعليكم السلام، حياك الله. وصلتنا رسالتك وسنكون معك خلال دقائق.",
  "متاحون للمعاينة أو الصيانة اليوم في الكويت، يرجى تأكيد المنطقة والوقت المناسب.",
  "تم تسجيل ملاحظتك، هل تفضّل التواصل اتصالاً أم عبر الواتساب؟"
];

function getActiveRole() {
  const s = getSession();
  return s && s.authenticated ? s.role : null;
}

const LOCAL_ACCOUNTS = [
  { name: "Bilel Ammar", aliases: ["bilel ammar", "bilel", "بلال عمار", "بلال"], role: "admin", expertId: "bilel", pass: "Bilel@2026" },
  { name: "Hamdi Ammar", aliases: ["hamdi ammar", "hamdi", "حمدي عمار", "حمدي"], role: "expert", expertId: "hamdi", pass: "Hamdi@2026" },
  { name: "Iskander", aliases: ["iskander", "إسكندر", "اسكندر"], role: "expert", expertId: "iskander", pass: "Iskander@2026" }
];

function renderAuthState() {
  const role = getActiveRole();
  const loginBox = document.getElementById("loginPanel");
  const consoleBox = document.getElementById("consolePanel");
  const badge = document.getElementById("activeRoleLabel");
  const logoutBtn = document.getElementById("logoutBtn");

  if (!role) {
    if (loginBox) {
      loginBox.hidden = false;
      loginBox.style.display = "block";
    }
    if (consoleBox) {
      consoleBox.hidden = true;
      consoleBox.style.display = "none";
    }
    if (logoutBtn) logoutBtn.hidden = true;
    if (badge) badge.textContent = "غير مسجّل دخول";
    return;
  }

  if (loginBox) {
    loginBox.hidden = true;
    loginBox.style.display = "none";
  }
  if (consoleBox) {
    consoleBox.hidden = false;
    consoleBox.style.display = "block";
  }
  if (logoutBtn) logoutBtn.hidden = false;

  const experts = getExperts();
  const matchedExp = experts.find((e) => e.id === role);
  if (badge) {
    const sess = getSession();
    badge.textContent = role === "admin" ? `المدير العام (صلاحية كاملة) — ${(sess && sess.name) || ""}` : `حساب الخبير: ${matchedExp ? matchedExp.name : role}`;
  }

  const resetBtnEl = document.getElementById("resetDemoBtn");
  if (resetBtnEl) resetBtnEl.hidden = role !== "admin";
  updateTabVisibility(role);
  renderAdminAll(role);
}

function updateTabVisibility(role) {
  const bookingsTabBtn = document.getElementById("tabBtnBookings");
  const reviewsTabBtn = document.getElementById("tabBtnReviews");

  if (bookingsTabBtn) {
    bookingsTabBtn.hidden = !role;
    bookingsTabBtn.style.display = role ? "inline-flex" : "none";
  }
  if (reviewsTabBtn) {
    reviewsTabBtn.hidden = !role;
    reviewsTabBtn.style.display = role ? "inline-flex" : "none";
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === currentAdminTab;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
    const isMatch = panel.dataset.tabPanel === currentAdminTab;
    panel.hidden = !isMatch;
    panel.style.display = isMatch ? "block" : "none";
  });
}

function switchAdminTab(tabName) {
  if (!tabName) return;
  currentAdminTab = tabName;
  const role = getActiveRole() || "admin";
  lastInboxSignature = "";
  updateTabVisibility(role);
  renderAdminAll(role);
}

function renderAdminKPIs(role) {
  const container = document.getElementById("adminKpiGrid");
  if (!container) return;
  try {
    const threads = getThreads();
    const visibleThreads = role === "admin" ? threads : threads.filter((t) => t.expertId === role);
    const unreadCount = visibleThreads.filter((t) => t.unreadByExpert).length;

    const allBookings = getBookings();
    const visibleBookings = role === "admin" ? allBookings : allBookings.filter((b) => b.expertId === role);
    const activeBookings = visibleBookings.filter((b) => b.status !== "مكتمل").length;

    const allReviews = getReviews();
    const visibleReviews = role === "admin" ? allReviews : allReviews.filter((r) => r.expertId === role);
    const avgRating = visibleReviews.length
      ? (visibleReviews.reduce((a, r) => a + (Number(r.rating) || 5), 0) / visibleReviews.length).toFixed(1)
      : "5.0";

    container.innerHTML = `
      <div class="kpi-card ${unreadCount > 0 ? "kpi-alert" : ""}">
        <span class="kpi-label">محادثات بانتظار الرد</span>
        <strong class="kpi-value">${unreadCount}</strong>
        <span class="kpi-sub">${unreadCount > 0 ? "تحتاج رداً فورياً الآن" : "تم الرد على الجميع"}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">إجمالي المحادثات المباشرة</span>
        <strong class="kpi-value">${visibleThreads.length}</strong>
        <span class="kpi-sub">متزامنة لحظياً مع الموقع</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">الحجوزات النشطة</span>
        <strong class="kpi-value">${activeBookings}</strong>
        <span class="kpi-sub">من أصل ${visibleBookings.length} حجز</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">تقييم العملاء في الكويت</span>
        <strong class="kpi-value">${avgRating} ★</strong>
        <span class="kpi-sub">${visibleReviews.length} تقييم موثّق</span>
      </div>
    `;
  } catch (err) {
    console.error("KPI render error:", err);
  }
}

function renderAdminAll(role) {
  if (!role) return;
  renderAdminKPIs(role);
  if (currentAdminTab === "inbox") renderLiveInbox(role);
  if (currentAdminTab === "profile") renderProfileEditorPanel(role);
  if (currentAdminTab === "bookings") renderBookingsPanel(role);
  if (currentAdminTab === "reviews") renderReviewsAndTeamPanel(role);
}

function renderLiveInbox(role, force = false) {
  const listEl = document.getElementById("inboxThreadList");
  const viewEl = document.getElementById("inboxActiveChatView");
  const badgeEl = document.getElementById("unreadMsgsCount");
  if (!listEl || !viewEl) return;

  try {
    const threads = getThreads();
    const experts = getExperts();
    const visible = role === "admin" ? threads : threads.filter((t) => t.expertId === role);

    const unread = visible.filter((t) => t.unreadByExpert).length;
    if (badgeEl) {
      badgeEl.textContent = unread > 0 ? `${unread}` : "";
      badgeEl.hidden = unread === 0;
    }

    if (!visible.length) {
      listEl.innerHTML = `<p class="muted small" style="padding:1rem;">لا توجد محادثات واردة حالياً.</p>`;
      viewEl.innerHTML = `<div class="inbox-empty"><p class="muted">ستظهر المحادثات المباشرة للعملاء هنا فور إرسالها.</p></div>`;
      lastInboxSignature = "empty";
      return;
    }

    if (!selectedThreadId || !visible.some((t) => t.id === selectedThreadId)) {
      selectedThreadId = visible[0].id;
    }

    const sig =
      role +
      "|" +
      selectedThreadId +
      "|" +
      visible.map((t) => `${t.id}:${(t.messages || []).length}:${t.unreadByExpert}`).join(",");

    if (!force && sig === lastInboxSignature) {
      return;
    }
    lastInboxSignature = sig;

    listEl.innerHTML = visible
      .map((t) => {
        const exp = experts.find((e) => e.id === t.expertId);
        const msgs = t.messages || [];
        const lastMsg = msgs[msgs.length - 1];
        const isSelected = t.id === selectedThreadId;
        return `
          <button type="button" class="thread-item ${isSelected ? "active" : ""} ${t.unreadByExpert ? "unread" : ""}" onclick="selectInboxThread('${escapeText(t.id)}')">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
              <strong>${escapeText(t.clientName)}</strong>
              <span class="small muted">${escapeText(t.updatedAt)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;margin:0.25rem 0;">
              <span class="small muted">${escapeText(t.clientPhone)}</span>
              <span class="pill" style="font-size:0.74rem;padding:0.1rem 0.5rem;">${escapeText(exp ? exp.name : t.expertId)}</span>
            </div>
            <div class="thread-preview">${escapeText(lastMsg ? lastMsg.text : "")}</div>
          </button>
        `;
      })
      .join("");

    const activeThread = visible.find((t) => t.id === selectedThreadId);
    if (!activeThread) return;

    if (activeThread.unreadByExpert) {
      activeThread.unreadByExpert = false;
      saveThreads(threads);
      renderAdminKPIs(role);
    }

    const exp = experts.find((e) => e.id === activeThread.expertId);

    viewEl.innerHTML = `
      <div class="chat-pane-head">
        <div>
          <strong style="font-size:1.08rem;">${escapeText(activeThread.clientName)}</strong>
          <span class="muted small"> • هاتف: <a href="tel:${escapeText(activeThread.clientPhone)}" style="text-decoration:underline;font-weight:700;">${escapeText(activeThread.clientPhone)}</a></span>
          ${activeThread.bookingRef ? `<span class="pill" style="margin-right:0.4rem;">حجز ${escapeText(activeThread.bookingRef)}</span>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <span class="pill-copper">الخبير: ${escapeText(exp ? exp.name : activeThread.expertId)}</span>
          ${
            role === "admin"
              ? `<button type="button" class="btn btn-danger btn-sm" onclick="deleteInboxThread('${escapeText(activeThread.id)}')">حذف</button>`
              : ""
          }
        </div>
      </div>

      <div class="chat-pane-messages" id="adminChatScroll">
        ${(activeThread.messages || [])
          .map(
            (m) => `
            <div class="admin-bubble ${m.sender === "expert" ? "is-expert" : "is-client"}">
              <div class="admin-bubble-meta">
                <strong>${m.sender === "expert" ? escapeText(exp ? exp.name : "الخبير") : escapeText(activeThread.clientName)}</strong>
                <span>${escapeText(m.time)}</span>
              </div>
              <div>${escapeText(m.text)}</div>
            </div>
          `
          )
          .join("")}
      </div>

      <div class="quick-replies" style="padding:0.65rem 1rem 0;">
        ${QUICK_TEMPLATES.map(
          (tpl, i) =>
            `<button type="button" class="btn btn-ghost btn-sm" onclick="fillAdminQuickReply(${i})">رد جاهز ${i + 1}</button>`
        ).join("")}
      </div>

      <form class="chat-pane-composer" onsubmit="submitAdminReply(event, '${escapeText(activeThread.id)}')">
        <input type="text" id="adminReplyInput" placeholder="اكتب ردك الفوري ليظهر مباشرة عند العميل..." autocomplete="off" required />
        <button type="submit" class="btn btn-primary">إرسال الرد</button>
      </form>
    `;

    const scroller = document.getElementById("adminChatScroll");
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  } catch (err) {
    console.error("Inbox render error:", err);
  }
}

function selectInboxThread(threadId) {
  selectedThreadId = threadId;
  lastInboxSignature = "";
  renderLiveInbox(getActiveRole(), true);
}

function fillAdminQuickReply(idx) {
  const input = document.getElementById("adminReplyInput");
  if (input && QUICK_TEMPLATES[idx]) {
    input.value = QUICK_TEMPLATES[idx];
    input.focus();
  }
}

function submitAdminReply(e, threadId) {
  e.preventDefault();
  const input = document.getElementById("adminReplyInput");
  if (!input || !input.value.trim()) return;
  sendLiveExpertReply(threadId, input.value.trim());
  lastInboxSignature = "";
  renderAdminAll(getActiveRole());
}

function deleteInboxThread(threadId) {
  if (!confirm("حذف هذه المحادثة نهائياً؟")) return;
  const threads = getThreads().filter((t) => t.id !== threadId);
  saveThreads(threads);
  deleteRemoteItem(STORAGE_KEYS.THREADS, threadId);
  selectedThreadId = null;
  lastInboxSignature = "";
  renderAdminAll(getActiveRole());
}

function openThreadForBooking(bookingId) {
  const booking = getBookings().find((b) => b.id === bookingId);
  if (!booking) return;
  const threads = getThreads();
  const cleanPhone = String(booking.phone || "").replace(/\s+/g, "");
  let thread = threads.find(
    (t) => t.expertId === booking.expertId && String(t.clientPhone || "").replace(/\s+/g, "") === cleanPhone
  );
  if (!thread) {
    thread = {
      id: "CHAT-" + Math.floor(100 + Math.random() * 900),
      expertId: booking.expertId,
      clientName: booking.clientName,
      clientPhone: booking.phone,
      bookingRef: booking.id,
      unreadByExpert: false,
      unreadByClient: true,
      updatedAt: nowKuwaitTime(),
      messages: [
        {
          id: "m-" + Date.now(),
          sender: "expert",
          text: `مرحباً ${booking.clientName}، تم استلام طلب الحجز رقم ${booking.id} (${booking.service}) في منطقة ${booking.area}.`,
          time: nowKuwaitTime()
        }
      ]
    };
    threads.unshift(thread);
    saveThreads(threads);
  }
  selectedThreadId = thread.id;
  switchAdminTab("inbox");
}

function renderProfileEditorPanel(role, feedbackMsg = "") {
  const container = document.getElementById("profileEditorContainer");
  if (!container) return;
  try {
    const experts = getExperts();
    const editableList = role === "admin" ? experts : experts.filter((e) => e.id === role);
    const selectedId =
      role === "admin"
        ? document.getElementById("adminTargetExpertSelect")?.value || (getSession() || {}).expertId || editableList[0]?.id
        : editableList[0]?.id;

    const exp = experts.find((e) => e.id === selectedId) || editableList[0];
    if (!exp) return;

    container.innerHTML = `
      ${
        role === "admin"
          ? `<div style="margin-bottom:1.1rem;max-width:400px;">
              <label class="field-label" for="adminTargetExpertSelect">اختر ملف الخبير للتعديل:</label>
              <select id="adminTargetExpertSelect" onchange="renderProfileEditorPanel('admin')">
                ${experts.map((e) => `<option value="${escapeText(e.id)}" ${e.id === exp.id ? "selected" : ""}>${escapeText(e.name)}</option>`).join("")}
              </select>
            </div>`
          : `<div class="pill" style="margin-bottom:0.85rem;">تعديل ملفك الشخصي (${escapeText(exp.name)}) — التحديث فوري في الموقع</div>`
      }

      <div class="grid-2" style="align-items:start;">
        <form id="expertProfileForm" data-target-id="${escapeText(exp.id)}" class="sub-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;flex-wrap:wrap;gap:0.5rem;">
            <h3 style="margin:0;">البيانات الأساسية والخبرات</h3>
            <label style="display:inline-flex;align-items:center;gap:0.45rem;font-weight:800;cursor:pointer;">
              <input type="checkbox" id="editOnlineStatus" ${exp.online !== false ? "checked" : ""} style="width:22px;height:22px;min-height:auto;" />
              <span>متاح للمعاينة الآن</span>
            </label>
          </div>

          <div class="expert-top" style="margin-bottom:0.85rem;">
            <img id="previewAvatarImg" src="${escapeText(exp.avatar)}" alt="${escapeText(exp.name)}" class="expert-avatar" />
            <div style="flex:1;">
              <label class="field-label" for="editAvatarFile" style="margin-top:0;">تغيير الصورة الشخصية</label>
              <input type="file" id="editAvatarFile" accept="image/*" />
              <input type="hidden" id="editAvatarUrl" value="${escapeText(exp.avatar)}" />
            </div>
          </div>

          <div class="form-row-2">
            <div>
              <label class="field-label" for="editName">الاسم</label>
              <input type="text" id="editName" value="${escapeText(exp.name)}" required />
            </div>
            <div>
              <label class="field-label" for="editYears">سنوات الخبرة</label>
              <input type="number" id="editYears" min="1" max="50" value="${escapeText(exp.years)}" required />
            </div>
          </div>

          <label class="field-label" for="editRole">المسمى التخصصي</label>
          <input type="text" id="editRole" value="${escapeText(exp.role)}" required />

          <label class="field-label" for="editAreas">المناطق في الكويت (افصل بفاصلة)</label>
          <input type="text" id="editAreas" value="${escapeText((exp.areas || []).join("، "))}" required />

          <label class="field-label" for="editSkills">المهارات (كل مهارة في سطر)</label>
          <textarea id="editSkills">${escapeText((exp.skills || []).join("\n"))}</textarea>

          <label class="field-label" for="editBio">نبذة مختصرة</label>
          <textarea id="editBio">${escapeText(exp.bio)}</textarea>

          <button type="submit" class="btn btn-primary" style="margin-top:0.9rem;">حفظ التعديلات</button>
          <div id="profileSaveFeedback" class="feedback">${escapeText(feedbackMsg)}</div>
        </form>

        <div class="sub-panel">
          <h3 style="margin:0 0 0.75rem;">إدارة الأعمال (قبل / وبعد)</h3>
          <form id="addWorkForm" data-target-id="${escapeText(exp.id)}" style="margin-bottom:1.1rem;">
            <div class="form-row-2">
              <div>
                <label class="field-label" for="workTitle" style="margin-top:0;">عنوان المشروع</label>
                <input type="text" id="workTitle" required placeholder="مثال: تنظيف مسبح أو صيانة مكيف في السالمية" />
              </div>
              <div>
                <label class="field-label" for="workArea" style="margin-top:0;">المنطقة</label>
                <input type="text" id="workArea" required placeholder="السالمية" />
              </div>
            </div>
            <label class="field-label" for="workMetric">النتيجة البارزة (اختياري)</label>
            <input type="text" id="workMetric" placeholder="مثال: تغطية كاملة 100%" />

            <div class="form-row-2">
              <div>
                <label class="field-label" for="workBefore">المشكلة (قبل)</label>
                <input type="text" id="workBefore" required placeholder="وصف الحالة قبل التنفيذ" />
              </div>
              <div>
                <label class="field-label" for="workAfter">الحل (بعد)</label>
                <input type="text" id="workAfter" required placeholder="النتيجة بعد الإنجاز" />
              </div>
            </div>

            <div class="form-row-2" style="margin-top:0.65rem;">
              <div>
                <label class="field-label" for="workBeforePhoto" style="margin-top:0;">صورة قبل التنفيذ (اختياري)</label>
                <input type="file" id="workBeforePhoto" accept="image/*" />
                <img id="previewWorkBeforeImg" alt="معاينة قبل" style="display:none;width:100%;max-height:130px;object-fit:cover;border-radius:10px;margin-top:0.45rem;border:1px solid var(--line);" />
              </div>
              <div>
                <label class="field-label" for="workAfterPhoto" style="margin-top:0;">صورة بعد التنفيذ (اختياري)</label>
                <input type="file" id="workAfterPhoto" accept="image/*" />
                <img id="previewWorkAfterImg" alt="معاينة بعد" style="display:none;width:100%;max-height:130px;object-fit:cover;border-radius:10px;margin-top:0.45rem;border:1px solid var(--line);" />
              </div>
            </div>
            <button type="submit" class="btn btn-accent btn-sm" style="margin-top:0.8rem;">+ إضافة مشروع جديد</button>
          </form>

          <div id="expertWorksManageList">
            ${
              (exp.works || []).length
                ? (exp.works || [])
                    .map(
                      (w) => `
                    <div class="msg-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                        <strong>${escapeText(w.title)} (${escapeText(w.area || "الكويت")})</strong>
                        <button type="button" class="btn btn-danger btn-sm" onclick="deleteExpertWork('${escapeText(exp.id)}', '${escapeText(w.id)}')">حذف</button>
                      </div>
                      <div class="small muted" style="margin-top:0.35rem;">قبل: ${escapeText(w.before)}</div>
                      <div class="small" style="margin-top:0.2rem;color:var(--ok);font-weight:800;">بعد: ${escapeText(w.after)}</div>
                      ${
                        w.beforeImage || w.afterImage
                          ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-top:0.5rem;">
                              ${w.beforeImage ? `<img src="${w.beforeImage}" alt="قبل" style="width:100%;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--line);" />` : `<div></div>`}
                              ${w.afterImage ? `<img src="${w.afterImage}" alt="بعد" style="width:100%;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--line);" />` : `<div></div>`}
                            </div>`
                          : ""
                      }
                    </div>
                  `
                    )
                    .join("")
                : `<p class="muted small">لا توجد أعمال مسجلة حالياً.</p>`
            }
          </div>
        </div>
      </div>
    `;

    const fileInput = document.getElementById("editAvatarFile");
    const urlInput = document.getElementById("editAvatarUrl");
    const previewImg = document.getElementById("previewAvatarImg");

    if (fileInput) {
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          const compressed = await compressImageToDataURL(file, 320);
          urlInput.value = compressed;
          if (previewImg) previewImg.src = compressed;
        } catch {
          alert("تعذّر معالجة الصورة المختارة.");
        }
      });
    }

    const profileForm = document.getElementById("expertProfileForm");
    if (profileForm) {
      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const targetId = profileForm.dataset.targetId;
        const all = getExperts();
        const idx = all.findIndex((item) => item.id === targetId);
        if (idx === -1) return;

        const areas = document
          .getElementById("editAreas")
          .value.split(/[,،]/)
          .map((s) => s.trim())
          .filter(Boolean);

        const skills = document
          .getElementById("editSkills")
          .value.split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);

        all[idx].online = Boolean(document.getElementById("editOnlineStatus")?.checked);
        all[idx].name = document.getElementById("editName").value.trim();
        all[idx].years = Math.max(1, parseInt(document.getElementById("editYears").value, 10) || 1);
        all[idx].role = document.getElementById("editRole").value.trim();
        all[idx].avatar = document.getElementById("editAvatarUrl").value.trim() || all[idx].avatar;
        all[idx].areas = areas.length ? areas : all[idx].areas;
        all[idx].skills = skills;
        all[idx].bio = document.getElementById("editBio").value.trim();

        if (saveExperts(all)) {
          renderProfileEditorPanel(role, "✅ تم حفظ التعديلات بنجاح وتحديث الموقع.");
        }
      });
    }

    let pendingBeforeImg = "";
    let pendingAfterImg = "";

    const workBeforeInput = document.getElementById("workBeforePhoto");
    const workAfterInput = document.getElementById("workAfterPhoto");
    const workBeforePreview = document.getElementById("previewWorkBeforeImg");
    const workAfterPreview = document.getElementById("previewWorkAfterImg");

    if (workBeforeInput) {
      workBeforeInput.addEventListener("change", async () => {
        const file = workBeforeInput.files && workBeforeInput.files[0];
        if (!file) {
          pendingBeforeImg = "";
          if (workBeforePreview) workBeforePreview.style.display = "none";
          return;
        }
        try {
          pendingBeforeImg = await compressImageToDataURL(file, 800);
          if (workBeforePreview) {
            workBeforePreview.src = pendingBeforeImg;
            workBeforePreview.style.display = "block";
          }
        } catch {
          alert("تعذّر معالجة صورة (قبل) المختارة.");
        }
      });
    }

    if (workAfterInput) {
      workAfterInput.addEventListener("change", async () => {
        const file = workAfterInput.files && workAfterInput.files[0];
        if (!file) {
          pendingAfterImg = "";
          if (workAfterPreview) workAfterPreview.style.display = "none";
          return;
        }
        try {
          pendingAfterImg = await compressImageToDataURL(file, 800);
          if (workAfterPreview) {
            workAfterPreview.src = pendingAfterImg;
            workAfterPreview.style.display = "block";
          }
        } catch {
          alert("تعذّر معالجة صورة (بعد) المختارة.");
        }
      });
    }

    const addWorkForm = document.getElementById("addWorkForm");
    if (addWorkForm) {
      addWorkForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const targetId = addWorkForm.dataset.targetId;
        const all = getExperts();
        const idx = all.findIndex((item) => item.id === targetId);
        if (idx === -1) return;

        all[idx].works = all[idx].works || [];
        all[idx].works.unshift({
          id: "w-" + Date.now(),
          title: document.getElementById("workTitle").value.trim(),
          area: document.getElementById("workArea").value.trim(),
          metric: document.getElementById("workMetric").value.trim(),
          before: document.getElementById("workBefore").value.trim(),
          after: document.getElementById("workAfter").value.trim(),
          beforeImage: pendingBeforeImg,
          afterImage: pendingAfterImg
        });

        if (saveExperts(all)) {
          renderAdminKPIs(role);
          renderProfileEditorPanel(role, "✅ تمت إضافة المشروع بالصور بنجاح.");
        }
      });
    }
  } catch (err) {
    console.error("Profile editor error:", err);
  }
}

function deleteExpertWork(expertId, workId) {
  const all = getExperts();
  const idx = all.findIndex((item) => item.id === expertId);
  if (idx === -1) return;
  all[idx].works = (all[idx].works || []).filter((w) => w.id !== workId);
  saveExperts(all);
  renderAdminAll(getActiveRole());
}

function renderBookingsPanel(role = getActiveRole()) {
  const tbody = document.getElementById("bookingsTableBody");
  const titleEl = document.getElementById("bookingsPanelTitle");
  if (!tbody) return;

  try {
    const experts = getExperts();
    let bookings = getBookings();

    if (role && role !== "admin") {
      bookings = bookings.filter((b) => b.expertId === role);
      const exp = experts.find((e) => e.id === role);
      if (titleEl && exp) titleEl.textContent = `سجل حجوزات المعاينة الخاصة بـ (${exp.name})`;
    } else if (titleEl) {
      titleEl.textContent = "سجل حجوزات المعاينة في الكويت (جميع الخبراء)";
    }

    if (bookingStatusFilter !== "all") {
      bookings = bookings.filter((b) => b.status === bookingStatusFilter);
    }

    if (bookingSearchQuery.trim()) {
      const q = bookingSearchQuery.trim().toLowerCase();
      bookings = bookings.filter(
        (b) =>
          String(b.id || "").toLowerCase().includes(q) ||
          String(b.clientName || "").toLowerCase().includes(q) ||
          String(b.phone || "").toLowerCase().includes(q) ||
          String(b.area || "").toLowerCase().includes(q) ||
          String(b.service || "").toLowerCase().includes(q)
      );
    }

    if (!bookings.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">لا توجد حجوزات مطابقة حالياً.</td></tr>`;
      return;
    }

    tbody.innerHTML = bookings
      .map((b) => {
        const exp = experts.find((e) => e.id === b.expertId);
        const pillClass = b.status === "مكتمل" ? "status-online" : b.status === "قيد المتابعة" ? "pill-copper" : "pill";
        return `
          <tr>
            <td><strong>${escapeText(b.id)}</strong><div class="small muted">${escapeText(b.createdAt || "اليوم")}</div></td>
            <td>
              <strong>${escapeText(b.clientName)}</strong>
              <div><a href="tel:${escapeText(b.phone)}" class="small" style="text-decoration:underline;font-weight:700;">📞 ${escapeText(b.phone)}</a></div>
            </td>
            <td>${escapeText(exp ? exp.name : b.expertId)}</td>
            <td><strong>${escapeText(b.area)}</strong><div class="small muted">${escapeText(b.service)}</div></td>
            <td><span class="${pillClass}">${escapeText(b.status)}</span></td>
            <td>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
                <select onchange="updateBookingStatus('${escapeText(b.id)}', this.value)" style="padding:0.4rem 0.6rem;min-height:42px;width:auto;">
                  <option value="جديد" ${b.status === "جديد" ? "selected" : ""}>جديد</option>
                  <option value="قيد المتابعة" ${b.status === "قيد المتابعة" ? "selected" : ""}>قيد المتابعة</option>
                  <option value="مكتمل" ${b.status === "مكتمل" ? "selected" : ""}>مكتمل</option>
                </select>
                <button type="button" class="btn btn-ghost btn-sm" onclick="openThreadForBooking('${escapeText(b.id)}')">💬 مراسلة</button>
                ${
                  role === "admin"
                    ? `<button type="button" class="btn btn-danger btn-sm" onclick="deleteBookingRecord('${escapeText(b.id)}')">حذف</button>`
                    : ""
                }
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Bookings render error:", err);
    tbody.innerHTML = `<tr><td colspan="6" class="muted">حدث خطأ أثناء تحميل الحجوزات. اضغط "استعادة البيانات" بالأعلى لتحديث السجل.</td></tr>`;
  }
}

function updateBookingStatus(bookingId, status) {
  const bookings = getBookings();
  const target = bookings.find((b) => b.id === bookingId);
  if (!target) return;
  target.status = status;
  saveBookings(bookings);
  const role = getActiveRole();
  renderAdminKPIs(role);
  renderBookingsPanel(role);
}

function deleteBookingRecord(bookingId) {
  if (!confirm("حذف هذا الحجز نهائياً؟")) return;
  saveBookings(getBookings().filter((b) => b.id !== bookingId));
  deleteRemoteItem(STORAGE_KEYS.BOOKINGS, bookingId);
  const role = getActiveRole();
  renderAdminKPIs(role);
  renderBookingsPanel(role);
}

function renderReviewsAndTeamPanel(role = getActiveRole()) {
  const revList = document.getElementById("adminReviewsList");
  const teamList = document.getElementById("teamOverviewList");
  const filterWrap = document.getElementById("adminReviewFilterWrap");

  try {
    const experts = getExperts();
    let reviews = getReviews();

    if (filterWrap) {
      filterWrap.hidden = role !== "admin";
      filterWrap.style.display = role === "admin" ? "block" : "none";
    }

    if (role && role !== "admin") {
      reviews = reviews.filter((r) => r.expertId === role);
    } else if (reviewExpertFilter !== "all") {
      reviews = reviews.filter((r) => r.expertId === reviewExpertFilter);
    }

    if (revList) {
      revList.innerHTML = reviews.length
        ? reviews
            .map((r) => {
              const exp = experts.find((e) => e.id === r.expertId);
              const starsCount = Math.min(5, Math.max(1, Number(r.rating) || 5));
              return `
                <div class="msg-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                    <div>
                      <strong>${escapeText(r.clientName)}</strong> (${escapeText(r.area)}) • <span class="review-stars">${"★".repeat(starsCount)}</span>
                    </div>
                    ${
                      role === "admin"
                        ? `<button type="button" class="btn btn-danger btn-sm" onclick="deleteReviewItem('${escapeText(r.id)}')">حذف</button>`
                        : ""
                    }
                  </div>
                  <div class="small muted">الخبير: ${escapeText(exp ? exp.name : r.expertId)} • ${escapeText(r.service)}</div>
                  <p style="margin:0.45rem 0 0;font-size:0.95rem;">"${escapeText(r.comment)}"</p>
                </div>
              `;
            })
            .join("")
        : `<p class="muted small">لا توجد تقييمات مسجلة حالياً.</p>`;
    }

    if (teamList) {
      teamList.innerHTML = experts
        .map((e) => {
          const isOnline = e.online !== false;
          return `
          <div class="msg-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.65rem;">
              <div style="display:flex;align-items:center;gap:0.7rem;">
                <img src="${escapeText(e.avatar)}" alt="${escapeText(e.name)}" style="width:48px;height:48px;border-radius:12px;object-fit:cover;" />
                <div>
                  <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
                    <strong>${escapeText(e.name)}</strong>
                    <span class="${isOnline ? "status-online" : "status-busy"}">${isOnline ? "متاح الآن" : "مشغول"}</span>
                  </div>
                  <span class="small muted">${escapeText(e.role)} • ${(e.works || []).length} أعمال</span>
                </div>
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                ${
                  role === "admin" || role === e.id
                    ? `<button type="button" class="btn btn-ghost btn-sm" onclick="toggleExpertAvailability('${escapeText(e.id)}')">${isOnline ? "تحويل لمشغول" : "تفعيل التوفر"}</button>`
                    : ""
                }
                <a href="expert.html?id=${encodeURIComponent(e.id)}" class="btn btn-primary btn-sm">فتح الصفحة</a>
              </div>
            </div>
          </div>
        `;
        })
        .join("");
    }
  } catch (err) {
    console.error("Reviews & team render error:", err);
  }
}

function toggleExpertAvailability(expertId) {
  const all = getExperts();
  const target = all.find((e) => e.id === expertId);
  if (!target) return;
  target.online = target.online === false ? true : false;
  saveExperts(all);
  renderReviewsAndTeamPanel(getActiveRole());
}

function deleteReviewItem(revId) {
  if (!confirm("حذف هذا التقييم؟")) return;
  saveReviews(getReviews().filter((r) => r.id !== revId));
  deleteRemoteItem(STORAGE_KEYS.REVIEWS, revId);
  renderAdminAll(getActiveRole());
}

// Expose handlers globally for inline onclick attributes
window.switchAdminTab = switchAdminTab;
window.selectInboxThread = selectInboxThread;
window.fillAdminQuickReply = fillAdminQuickReply;
window.submitAdminReply = submitAdminReply;
window.deleteInboxThread = deleteInboxThread;
window.openThreadForBooking = openThreadForBooking;
window.renderProfileEditorPanel = renderProfileEditorPanel;
window.deleteExpertWork = deleteExpertWork;
window.updateBookingStatus = updateBookingStatus;
window.deleteBookingRecord = deleteBookingRecord;
window.toggleExpertAvailability = toggleExpertAvailability;
window.deleteReviewItem = deleteReviewItem;

function initAdminConsole() {
  renderAuthState();

  // Delegated click listener so clicking anywhere on tab buttons always switches tabs
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest(".tab-btn[data-tab]");
    if (tabBtn) {
      e.preventDefault();
      switchAdminTab(tabBtn.dataset.tab);
    }
  });

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("loginName").value;
      const pass = document.getElementById("loginPassword").value;
      const err = document.getElementById("loginError");
      const fail = (msg) => { if (err) err.textContent = msg; };
      let session = null;

      if (REMOTE.on) {
        try {
          const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, password: pass }) });
          const d = await r.json();
          if (!r.ok) return fail(d.error || "تعذّر تسجيل الدخول.");
          session = { authenticated: true, role: d.role === "admin" ? "admin" : d.expertId, expertId: d.expertId, name: d.displayName, token: d.token };
        } catch { return fail("تعذّر الاتصال بالخادم."); }
      } else {
        // Offline/file mode only (no server): same names, checked in the browser.
        const n = name.trim().toLowerCase().replace(/\s+/g, " ");
        const acc = LOCAL_ACCOUNTS.find((a) => a.aliases.includes(n) && a.pass === pass);
        if (!acc) return fail("الاسم أو كلمة المرور غير صحيحة.");
        session = { authenticated: true, role: acc.role === "admin" ? "admin" : acc.expertId, expertId: acc.expertId, name: acc.name };
      }

      fail("");
      document.getElementById("loginPassword").value = "";
      setSession(session);
      lastInboxSignature = "";
      renderAuthState();
    });
  }

  const passwordForm = document.getElementById("passwordForm");
  if (passwordForm) {
    passwordForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fb = document.getElementById("pwFeedback");
      if (!REMOTE.on) { fb.textContent = "تغيير كلمة المرور يتطلب تشغيل الخادم (node server.js)."; return; }
      const r = await fetch("/api/password", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()), body: JSON.stringify({ oldPassword: document.getElementById("pwOld").value, newPassword: document.getElementById("pwNew").value }) });
      const d = await r.json();
      fb.textContent = r.ok ? "✅ تم تغيير كلمة المرور." : d.error;
      if (r.ok) passwordForm.reset();
    });
  }

  const bookingFilterEl = document.getElementById("adminBookingFilter");
  if (bookingFilterEl) {
    bookingFilterEl.addEventListener("change", () => {
      bookingStatusFilter = bookingFilterEl.value;
      renderBookingsPanel();
    });
  }

  const bookingSearchEl = document.getElementById("adminBookingSearch");
  if (bookingSearchEl) {
    bookingSearchEl.addEventListener("input", () => {
      bookingSearchQuery = bookingSearchEl.value;
      renderBookingsPanel();
    });
  }

  const reviewFilterEl = document.getElementById("adminReviewExpertFilter");
  if (reviewFilterEl) {
    reviewFilterEl.addEventListener("change", () => {
      reviewExpertFilter = reviewFilterEl.value;
      renderReviewsAndTeamPanel();
    });
  }

  const quickBookingForm = document.getElementById("adminQuickBookingForm");
  if (quickBookingForm) {
    quickBookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      createBookingRecord({
        expertId: document.getElementById("admBookExpert").value,
        clientName: document.getElementById("admBookClient").value,
        phone: document.getElementById("admBookPhone").value,
        area: document.getElementById("admBookArea").value,
        service: document.getElementById("admBookService").value
      });
      quickBookingForm.reset();
      const role = getActiveRole();
      renderAdminKPIs(role);
      renderBookingsPanel(role);
    });
  }

  const quickReviewForm = document.getElementById("adminQuickReviewForm");
  if (quickReviewForm) {
    quickReviewForm.addEventListener("submit", (e) => {
      e.preventDefault();
      createReviewRecord({
        clientName: document.getElementById("admRevClient").value,
        area: document.getElementById("admRevArea").value,
        expertId: document.getElementById("admRevExpert").value,
        rating: document.getElementById("admRevRating").value,
        service: document.getElementById("admRevService").value,
        comment: document.getElementById("admRevComment").value
      });
      quickReviewForm.reset();
      const role = getActiveRole();
      renderAdminKPIs(role);
      renderReviewsAndTeamPanel(role);
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearSession();
      renderAuthState();
    });
  }

  const resetBtn = document.getElementById("resetDemoBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!confirm("استعادة جميع البيانات الافتراضية؟")) return;
      resetKuwaitDemoData();
      renderAuthState();
    });
  }

  window.addEventListener("storage", () => {
    const role = getActiveRole();
    if (role && currentAdminTab !== "profile") renderAdminAll(role);
  });

  setInterval(() => {
    const role = getActiveRole();
    if (role && currentAdminTab === "inbox") {
      renderAdminKPIs(role);
      renderLiveInbox(role, false);
    }
  }, 2000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdminConsole);
} else {
  initAdminConsole();
}
