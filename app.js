let activeAreaFilter = "all";
let activeWorkFilter = "all";
let activeReviewFilter = "all";
let bookingWizardStep = 1;

const QUICK_PROBLEMS = [
  {
    icon: "🏊",
    title: "تنظيف وصيانة المسابح",
    desc: "ننظف المسبح ونصلّح المضخات والفلاتر ونضبط نقاء المياه.",
    expertId: "hamdi",
    service: "تنظيف وصيانة المسابح ومعالجة المياه"
  },
  {
    icon: "❄️",
    title: "أعطال وغسيل التكييف",
    desc: "نحل ضعف التبريد وتنقيط المياه ونغسل ونشحن المكيفات.",
    expertId: "bilel",
    service: "صيانة وغسيل التكييف وكل ما يخص التبريد"
  },
  {
    icon: "🧺",
    title: "تصليح غسالات الملابس",
    desc: "نصلّح الغسالة إذا كانت لا تعصر أو لا تصرف الماء أو بها صوت.",
    expertId: "iskander",
    service: "تصليح غسالات الملابس وصيانة الأعطال"
  },
  {
    icon: "🛠️",
    title: "صيانة دورية للمسبح والتكييف والغسالة",
    desc: "فحص وصيانة وقائية للمسابح وأجهزة التكييف والغسالات.",
    expertId: "hamdi",
    service: "صيانة دورية للمسابح والتكييف والغسالات"
  }
];

function renderQuickProblems() {
  const grid = document.getElementById("quickHelpGrid");
  if (!grid) return;
  grid.innerHTML = QUICK_PROBLEMS.map(
    (item) => `
    <button type="button" class="quick-problem-card js-open-booking" data-expert-id="${escapeText(item.expertId)}" data-service="${escapeText(item.service)}">
      <div>
        <div class="qp-icon" aria-hidden="true">${item.icon}</div>
        <span class="qp-title">${escapeText(item.title)}</span>
        <span class="qp-desc">${escapeText(item.desc)}</span>
      </div>
      <span class="qp-cta">اطلب المساعدة الآن ←</span>
    </button>
  `
  ).join("");
}

function renderHeroLiveDispatch() {
  const listEl = document.getElementById("heroLiveExpertsList");
  if (!listEl) return;
  const experts = getExperts();
  listEl.innerHTML = experts
    .map((exp) => {
      const isOnline = exp.online !== false;
      return `
      <div class="dispatch-row">
        <div style="display:flex;align-items:center;gap:0.7rem;">
          <img src="${escapeText(exp.avatar)}" alt="${escapeText(exp.name)}" class="dispatch-avatar" />
          <div>
            <strong style="display:block;font-size:1rem;line-height:1.25;">${escapeText(exp.name)}</strong>
            <span class="muted small">${escapeText((exp.areas || []).slice(0, 2).join(" • "))}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.45rem;">
          <span class="${isOnline ? "status-online" : "status-busy"}">
            <i class="live-dot-sm"></i> ${isOnline ? "متصل" : "مشغول حالياً"}
          </span>
          <button type="button" class="btn btn-primary btn-sm js-live-chat" data-expert-id="${escapeText(exp.id)}">محادثة</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function renderServicesGrid() {
  const container = document.getElementById("servicesGrid");
  if (!container) return;
  const experts = getExperts();

  container.innerHTML = DEFAULT_SERVICES.map((srv) => {
    const exp = experts.find((e) => e.id === srv.expertId) || experts[0];
    return `
      <article class="card service-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.75rem;flex-wrap:wrap;">
            <span class="pill-copper">${escapeText(srv.warranty)}</span>
            <span class="muted small">${escapeText(srv.duration)}</span>
          </div>
          <h3 style="margin:0 0 0.45rem;font-size:1.22rem;">${srv.icon || ""} ${escapeText(srv.title)}</h3>
          <div class="muted small tech-jargon" style="margin-bottom:0.45rem;font-weight:700;">${escapeText(srv.techLabel || "")}</div>
          <p class="muted" style="margin:0;font-size:0.97rem;">${escapeText(srv.desc)}</p>
        </div>
        <div class="card-actions" style="justify-content:space-between;">
          <span class="small" style="font-weight:800;">المختص: ${escapeText(exp.name)}</span>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" onclick="speakArabicText('${escapeText(srv.title + ". " + srv.desc)}')">🔊 استمع</button>
            <button type="button" class="btn btn-primary btn-sm js-open-booking" data-expert-id="${escapeText(exp.id)}" data-service="${escapeText(srv.title)}">
              اطلب زيارة الآن
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function populateAreaFilter() {
  const filterEl = document.getElementById("areaFilterSelect");
  if (!filterEl) return;
  const experts = getExperts();
  const areasSet = new Set(KUWAIT_GOVERNORATES);
  experts.forEach((e) => (e.areas || []).forEach((a) => areasSet.add(a)));

  filterEl.innerHTML =
    `<option value="all">جميع مناطق الكويت</option>` +
    Array.from(areasSet)
      .map((area) => `<option value="${escapeText(area)}">${escapeText(area)}</option>`)
      .join("");
  filterEl.value = activeAreaFilter;
}

function renderKuwaitExperts() {
  const container = document.getElementById("expertsGrid");
  if (!container) return;
  let experts = getExperts();

  if (activeAreaFilter && activeAreaFilter !== "all") {
    experts = experts.filter((exp) => (exp.areas || []).includes(activeAreaFilter));
  }

  if (!experts.length) {
    container.innerHTML = `<div class="panel" style="grid-column:1/-1;"><p class="muted">لا يوجد خبراء مسجلون حالياً في هذه المنطقة.</p></div>`;
    return;
  }

  container.innerHTML = experts
    .map((exp) => {
      const isOnline = exp.online !== false;
      return `
      <article class="card">
        <div>
          <div class="expert-top">
            <img src="${escapeText(exp.avatar)}" alt="${escapeText(exp.name)}" class="expert-avatar" />
            <div>
              <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
                <span class="pill">${escapeText(exp.years)} سنوات خبرة</span>
                <span class="${isOnline ? "status-online" : "status-busy"}"><i class="live-dot-sm"></i> ${isOnline ? "متاح الآن" : "مشغول بموعد"}</span>
              </div>
              <h3 style="margin:0.4rem 0 0.2rem;font-size:1.25rem;">${escapeText(exp.name)}</h3>
              <div class="muted small" style="font-weight:700;">${escapeText(exp.role)}</div>
            </div>
          </div>
          <p class="muted" style="margin-top:0.85rem;font-size:0.96rem;">${escapeText(exp.bio)}</p>
          <div class="tag-list">
            ${(exp.areas || []).map((a) => `<span class="tag">📍 ${escapeText(a)}</span>`).join("")}
          </div>
        </div>
        <div class="card-actions">
          <a href="expert.html?id=${encodeURIComponent(exp.id)}" class="btn btn-ghost btn-sm">
            الملف والأعمال
          </a>
          <button type="button" class="btn btn-primary btn-sm js-live-chat" data-expert-id="${escapeText(exp.id)}">
            💬 محادثة
          </button>
          <button type="button" class="btn btn-accent btn-sm js-open-booking" data-expert-id="${escapeText(exp.id)}">
            📅 حجز موعد
          </button>
        </div>
      </article>
    `;
    })
    .join("");
}

function renderBeforeAfterShowcase() {
  const container = document.getElementById("beforeAfterGrid");
  if (!container) return;
  const experts = getExperts();
  const rows = [];

  experts.forEach((exp) => {
    if (activeWorkFilter !== "all" && exp.id !== activeWorkFilter) return;
    (exp.works || []).forEach((w) => {
      rows.push({ expert: exp, work: w });
    });
  });

  if (!rows.length) {
    container.innerHTML = `<p class="muted">لا توجد أعمال مضافة حالياً لهذا التصنيف.</p>`;
    return;
  }

  container.innerHTML = rows
    .map(
      ({ expert, work }) => `
      <article class="card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <strong style="font-size:1.12rem;">${escapeText(work.title)}</strong>
            <div style="display:flex;gap:0.4rem;align-items:center;">
              ${work.metric ? `<span class="pill-copper">${escapeText(work.metric)}</span>` : ""}
              <span class="pill">${escapeText(work.area || "الكويت")}</span>
            </div>
          </div>
          <div class="muted small" style="margin-top:0.3rem;">
            تنفيذ: <a href="expert.html?id=${encodeURIComponent(expert.id)}" style="text-decoration:underline;font-weight:800;">${escapeText(expert.name)}</a>
          </div>
          <div class="ba-grid-pair">
            <div class="ba-box">
              <span class="ba-label ba-before">قبل التنفيذ</span>
              ${
                work.beforeImage
                  ? `<img src="${work.beforeImage}" alt="${escapeText(work.title)} - قبل" class="ba-photo" loading="lazy" />`
                  : ""
              }
              <div style="font-size:0.93rem;">${escapeText(work.before)}</div>
            </div>
            <div class="ba-box">
              <span class="ba-label ba-after">بعد التنفيذ</span>
              ${
                work.afterImage
                  ? `<img src="${work.afterImage}" alt="${escapeText(work.title)} - بعد" class="ba-photo" loading="lazy" />`
                  : ""
              }
              <div style="font-size:0.93rem;">${escapeText(work.after)}</div>
            </div>
          </div>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-ghost btn-sm js-live-chat" data-expert-id="${escapeText(expert.id)}" data-subject="مرحباً، أود الاستفسار عن خدمة مشابهة لـ: ${escapeText(work.title)}">
            اسأل الخبير عن عمل مشابه
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderReviewsSection() {
  const grid = document.getElementById("reviewsGrid");
  const avgEl = document.getElementById("reviewsAvgScore");
  const topbarRating = document.getElementById("topbarRatingValue");
  const countEl = document.getElementById("reviewsTotalCount");
  if (!grid) return;

  const allReviews = getReviews();
  const experts = getExperts();

  if (allReviews.length) {
    const sum = allReviews.reduce((acc, r) => acc + (r.rating || 5), 0);
    const avg = (sum / allReviews.length).toFixed(1);
    if (avgEl) avgEl.textContent = avg;
    if (topbarRating) topbarRating.textContent = `${avg}★`;
  }
  if (countEl) {
    countEl.textContent = `بناءً على ${allReviews.length} تقييم موثّق في الكويت`;
  }

  const visible =
    activeReviewFilter === "all"
      ? allReviews
      : allReviews.filter((r) => r.expertId === activeReviewFilter);

  if (!visible.length) {
    grid.innerHTML = `<div class="panel" style="grid-column:1/-1;"><p class="muted">لا توجد تقييمات لهذا الخبير بعد. كن أول من يشارك تجربته!</p></div>`;
    return;
  }

  grid.innerHTML = visible
    .map((rev) => {
      const exp = experts.find((e) => e.id === rev.expertId);
      const stars = "★".repeat(rev.rating || 5) + "☆".repeat(5 - (rev.rating || 5));
      return `
        <article class="card review-card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
              <span class="review-stars" aria-label="${rev.rating} من 5">${stars}</span>
              <span class="pill">${escapeText(rev.service || "خدمة معتمدة")}</span>
            </div>
            <p style="margin:0.4rem 0 0.85rem;font-size:1rem;line-height:1.75;">"${escapeText(rev.comment)}"</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:0.75rem;border-top:1.5px solid var(--line);font-size:0.88rem;">
            <div>
              <strong>${escapeText(rev.clientName)}</strong>
              <span class="muted"> • ${escapeText(rev.area)}</span>
            </div>
            <span class="muted">الخبير: <strong>${escapeText(exp ? exp.name : "")}</strong></span>
          </div>
        </article>
      `;
    })
    .join("");
}

function populateExpertSelects() {
  const experts = getExperts();
  const selects = document.querySelectorAll("[data-expert-select]");
  selects.forEach((sel) => {
    const currentVal = sel.value;
    sel.innerHTML = experts
      .map((e) => `<option value="${escapeText(e.id)}">${escapeText(e.name)} — ${(e.areas || []).slice(0, 3).map(escapeText).join("، ")}</option>`)
      .join("");
    if (currentVal && experts.some((e) => e.id === currentVal)) {
      sel.value = currentVal;
    }
  });
}

function renderWizardTiles() {
  const srvTiles = document.getElementById("wizardServiceTiles");
  if (srvTiles) {
    const currentSrv = document.getElementById("bookingService")?.value || "";
    srvTiles.innerHTML = DEFAULT_SERVICES.map(
      (s) => `
      <button type="button" class="choice-tile ${currentSrv === s.title ? "selected" : ""}" data-wiz-srv="${escapeText(s.title)}" data-wiz-exp="${escapeText(s.expertId)}">
        ${s.icon} ${escapeText(s.title)}
      </button>
    `
    ).join("");
  }

  const areaTiles = document.getElementById("wizardAreaTiles");
  if (areaTiles) {
    const currentArea = document.getElementById("bookingArea")?.value || "";
    areaTiles.innerHTML = KUWAIT_GOVERNORATES.map(
      (g) => `
      <button type="button" class="choice-tile ${currentArea === g ? "selected" : ""}" data-wiz-area="${escapeText(g)}">
        📍 ${escapeText(g)}
      </button>
    `
    ).join("");
  }
}

function setBookingWizardStep(step) {
  bookingWizardStep = Math.min(3, Math.max(1, step));
  document.querySelectorAll("[data-wiz-step]").forEach((el) => {
    el.hidden = Number(el.dataset.wizStep) !== bookingWizardStep;
  });
  document.querySelectorAll("[data-wiz-pill]").forEach((pill) => {
    const num = Number(pill.dataset.wizPill);
    pill.classList.toggle("active", num === bookingWizardStep);
    pill.classList.toggle("done", num < bookingWizardStep);
  });
  renderWizardTiles();
}

function openBookingModal(expertId = "", prefillService = "") {
  populateExpertSelects();
  const modal = document.getElementById("bookingModal");
  const sel = document.getElementById("bookingExpertId");
  const srvInput = document.getElementById("bookingService");
  const fb = document.getElementById("bookingFeedback");
  if (fb) fb.innerHTML = "";
  if (sel && expertId) sel.value = expertId;
  if (srvInput && prefillService) srvInput.value = prefillService;

  const prof = getClientProfile();
  if (prof) {
    const nameEl = document.getElementById("bookingClientName");
    const phoneEl = document.getElementById("bookingPhone");
    if (nameEl && !nameEl.value) nameEl.value = prof.name || "";
    if (phoneEl && !phoneEl.value) phoneEl.value = prof.phone || "";
  }

  // If service is already chosen, jump straight to step 2 (location) to save time!
  setBookingWizardStep(prefillService ? 2 : 1);
  if (modal) modal.hidden = false;
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal");
  if (modal) modal.hidden = true;
}

function openReviewModal() {
  populateExpertSelects();
  const modal = document.getElementById("reviewModal");
  const fb = document.getElementById("reviewFeedback");
  if (fb) fb.textContent = "";
  if (modal) modal.hidden = false;
}

function closeReviewModal() {
  const modal = document.getElementById("reviewModal");
  if (modal) modal.hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  renderQuickProblems();
  renderHeroLiveDispatch();
  renderServicesGrid();
  populateAreaFilter();
  renderKuwaitExperts();
  renderBeforeAfterShowcase();
  renderReviewsSection();
  populateExpertSelects();

  document.addEventListener("click", (e) => {
    const chatBtn = e.target.closest(".js-live-chat");
    if (chatBtn) {
      openLiveChatWith(chatBtn.dataset.expertId || "hamdi", chatBtn.dataset.subject || "");
      return;
    }
    const bookBtn = e.target.closest(".js-open-booking");
    if (bookBtn) {
      openBookingModal(bookBtn.dataset.expertId || "", bookBtn.dataset.service || "");
      return;
    }
    const wizSrv = e.target.closest("[data-wiz-srv]");
    if (wizSrv) {
      const srvInput = document.getElementById("bookingService");
      const expSel = document.getElementById("bookingExpertId");
      if (srvInput) srvInput.value = wizSrv.dataset.wizSrv;
      if (expSel && wizSrv.dataset.wizExp) expSel.value = wizSrv.dataset.wizExp;
      setBookingWizardStep(2);
      return;
    }
    const wizArea = e.target.closest("[data-wiz-area]");
    if (wizArea) {
      const areaInput = document.getElementById("bookingArea");
      if (areaInput) areaInput.value = wizArea.dataset.wizArea;
      setBookingWizardStep(3);
      return;
    }
    if (e.target.classList.contains("modal-backdrop")) {
      e.target.hidden = true;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeBookingModal();
      closeReviewModal();
      toggleLiveChat(false);
    }
  });

  const areaFilterSelect = document.getElementById("areaFilterSelect");
  if (areaFilterSelect) {
    areaFilterSelect.addEventListener("change", () => {
      activeAreaFilter = areaFilterSelect.value;
      renderKuwaitExperts();
    });
  }

  document.querySelectorAll("[data-work-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-work-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeWorkFilter = btn.dataset.workFilter;
      renderBeforeAfterShowcase();
    });
  });

  document.querySelectorAll("[data-review-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-review-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeReviewFilter = btn.dataset.reviewFilter;
      renderReviewsSection();
    });
  });

  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const clientName = document.getElementById("bookingClientName").value.trim();
      const phone = document.getElementById("bookingPhone").value.trim();
      const area = document.getElementById("bookingArea").value.trim() || "الكويت";
      const service = document.getElementById("bookingService").value.trim() || "معاينة فنية";
      const expertId = document.getElementById("bookingExpertId").value;

      if (!clientName || !phone) {
        setBookingWizardStep(3);
        return;
      }

      saveClientProfile({ name: clientName, phone });
      const newBooking = createBookingRecord({
        expertId,
        clientName,
        phone,
        area,
        service
      });

      const fb = document.getElementById("bookingFeedback");
      if (fb) {
        fb.innerHTML = `
          <div class="sub-panel" style="border-color:var(--ok);background:var(--ok-bg);color:var(--ok);">
            <div style="font-size:1.05rem;margin-bottom:0.4rem;">✅ تم تسجيل طلبك بنجاح! رقم الحجز: <strong>${escapeText(newBooking.id)}</strong></div>
            <div class="small" style="margin-bottom:0.65rem;">سيتواصل معك الخبير المختص عبر الهاتف خلال دقائق لتأكيد الموعد.</div>
            <button type="button" class="btn btn-primary btn-sm" onclick="closeBookingModal(); openLiveChatWith('${escapeText(expertId)}', 'مرحباً، قمت بحجز موعد برقم ${escapeText(newBooking.id)} في منطقة ${escapeText(area)}');">
              💬 تابع الحجز في المحادثة المباشرة
            </button>
          </div>
        `;
      }
      bookingForm.reset();
      populateExpertSelects();
    });
  }

  const reviewForm = document.getElementById("reviewForm");
  if (reviewForm) {
    reviewForm.addEventListener("submit", (e) => {
      e.preventDefault();
      createReviewRecord({
        clientName: document.getElementById("revClientName").value,
        area: document.getElementById("revArea").value,
        expertId: document.getElementById("revExpertId").value,
        rating: document.getElementById("revRating").value,
        service: document.getElementById("revService").value,
        comment: document.getElementById("revComment").value
      });
      reviewForm.reset();
      populateExpertSelects();
      renderReviewsSection();
      closeReviewModal();
    });
  }

  window.addEventListener("storage", () => {
    renderHeroLiveDispatch();
    populateAreaFilter();
    renderKuwaitExperts();
    renderBeforeAfterShowcase();
    renderReviewsSection();
  });
});
