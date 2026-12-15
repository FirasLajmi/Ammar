document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const expertId = params.get("id") || "hamdi";
  const exp = getExpertById(expertId);

  // Per-expert SEO: unique title, description, canonical, share tags and structured data
  (function applyExpertSEO() {
    const BASE = "https://YOUR-DOMAIN.com";
    const url = `${BASE}/expert.html?id=${encodeURIComponent(exp.id)}`;
    const title = `${exp.name} — ${exp.role} في الكويت | AMMARS`;
    let desc = `${exp.name}: ${exp.role}. ${exp.years} سنوات خبرة في الكويت. ${exp.bio}`;
    if (desc.length > 155) desc = desc.slice(0, 152).trim() + "…";
    const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); };
    document.title = title;
    set('meta[name="description"]', "content", desc);
    set('link[rel="canonical"]', "href", url);
    set('link[hreflang="ar-KW"]', "href", url);
    set('link[hreflang="x-default"]', "href", url);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", desc);
    set('meta[property="og:url"]', "content", url);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", desc);
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": url + "#person",
      name: exp.name,
      jobTitle: exp.role,
      description: exp.bio,
      url,
      worksFor: { "@type": "HomeAndConstructionBusiness", name: "AMMARS — عمار تك برو", url: BASE + "/" },
      areaServed: (exp.areas || []).map((a) => ({ "@type": "AdministrativeArea", name: a })),
      knowsAbout: exp.skills || []
    });
    document.head.appendChild(ld);
  })();

  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === `expert.html?id=${exp.id}`) {
      link.classList.add("nav-pill");
    }
  });

  const profileEl = document.getElementById("expertProfileView");
  const worksEl = document.getElementById("expertWorksView");
  const reviewsEl = document.getElementById("expertReviewsView");

  if (profileEl) {
    const isOnline = exp.online !== false;
    profileEl.innerHTML = `
      <div class="panel">
        <div class="expert-top" style="align-items:flex-start;flex-wrap:wrap;">
          <img src="${escapeText(exp.avatar)}" alt="${escapeText(exp.name)}" class="expert-avatar-lg" />
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
              <span class="pill">${escapeText(exp.years)} سنوات خبرة في الكويت</span>
              <span class="${isOnline ? "status-online" : "status-busy"}"><i class="live-dot-sm"></i> ${isOnline ? "متصل الآن للمحادثة" : "مشغول بموعد ميداني"}</span>
            </div>
            <h1 style="margin:0.45rem 0 0.25rem;font-size:2rem;">${escapeText(exp.name)}</h1>
            <div class="muted" style="font-weight:800;">${escapeText(exp.role)}</div>
            <p style="margin-top:0.75rem;max-width:68ch;font-size:1.03rem;">${escapeText(exp.bio)}</p>
            <div class="tag-list">
              ${(exp.areas || []).map((a) => `<span class="tag">📍 ${escapeText(a)}</span>`).join("")}
            </div>
            <div style="margin-top:1.25rem;display:flex;gap:0.65rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" onclick="openLiveChatWith('${escapeText(exp.id)}')">
                💬 ابدأ محادثة مباشرة مع ${escapeText(exp.name)}
              </button>
              <button type="button" class="btn btn-accent" onclick="openExpertBookingModal('${escapeText(exp.id)}')">
                📅 احجز موعد زيارة مع ${escapeText(exp.name)}
              </button>
              <button type="button" class="btn btn-ghost" onclick="speakArabicText('${escapeText(exp.name + ". " + exp.role + ". " + exp.bio)}')">
                🔊 استمع للتعريف
              </button>
            </div>
          </div>
        </div>

        <hr style="border:none;border-top:1.5px solid var(--line);margin:1.4rem 0;" />

        <h3>الخبرات والخدمات المعتمدة</h3>
        <div class="tag-list">
          ${(exp.skills || []).map((s) => `<span class="tag">✓ ${escapeText(s)}</span>`).join("")}
        </div>
      </div>
    `;
  }

  if (worksEl) {
    const works = exp.works || [];
    if (!works.length) {
      worksEl.innerHTML = `<div class="panel"><p class="muted">لا توجد أعمال مسجلة لهذا الخبير بعد.</p></div>`;
    } else {
      worksEl.innerHTML = works
        .map(
          (w) => `
          <article class="card">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                <h3 style="margin:0;">${escapeText(w.title)}</h3>
                <div style="display:flex;gap:0.4rem;">
                  ${w.metric ? `<span class="pill-copper">${escapeText(w.metric)}</span>` : ""}
                  <span class="pill">${escapeText(w.area || "الكويت")}</span>
                </div>
              </div>
              <div class="ba-grid-pair">
                <div class="ba-box">
                  <span class="ba-label ba-before">قبل التنفيذ</span>
                  ${
                    w.beforeImage
                      ? `<img src="${w.beforeImage}" alt="${escapeText(w.title)} - قبل" class="ba-photo" loading="lazy" />`
                      : ""
                  }
                  <div>${escapeText(w.before)}</div>
                </div>
                <div class="ba-box">
                  <span class="ba-label ba-after">بعد التنفيذ</span>
                  ${
                    w.afterImage
                      ? `<img src="${w.afterImage}" alt="${escapeText(w.title)} - بعد" class="ba-photo" loading="lazy" />`
                      : ""
                  }
                  <div>${escapeText(w.after)}</div>
                </div>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }
  }

  if (reviewsEl) {
    const revList = getReviews().filter((r) => r.expertId === exp.id);
    if (!revList.length) {
      reviewsEl.innerHTML = `<div class="panel"><p class="muted">لا توجد تقييمات مسجلة لهذا الخبير بعد.</p></div>`;
    } else {
      reviewsEl.innerHTML = revList
        .map(
          (r) => `
          <article class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="review-stars">${"★".repeat(r.rating || 5)}</span>
              <span class="pill">${escapeText(r.service)}</span>
            </div>
            <p style="margin:0.4rem 0 0.75rem;">"${escapeText(r.comment)}"</p>
            <div class="small muted"><strong>${escapeText(r.clientName)}</strong> • ${escapeText(r.area)}</div>
          </article>
        `
        )
        .join("");
    }
  }

  const expBookingForm = document.getElementById("expertBookingForm");
  if (expBookingForm) {
    expBookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const clientName = document.getElementById("expBookName").value.trim();
      const phone = document.getElementById("expBookPhone").value.trim();
      const area = document.getElementById("expBookArea").value.trim() || "الكويت";
      const service = document.getElementById("expBookService").value.trim() || "معاينة فنية";
      if (!clientName || !phone) return;

      saveClientProfile({ name: clientName, phone });
      const b = createBookingRecord({ expertId: exp.id, clientName, phone, area, service });
      const fb = document.getElementById("expBookingFeedback");
      if (fb) {
        fb.innerHTML = `✅ تم تسجيل الحجز برقم <strong>${escapeText(b.id)}</strong> لدى ${escapeText(exp.name)}.`;
      }
      expBookingForm.reset();
    });
  }
});

function openExpertBookingModal(expertId) {
  const modal = document.getElementById("expertBookingModal");
  const prof = getClientProfile();
  if (prof) {
    const n = document.getElementById("expBookName");
    const p = document.getElementById("expBookPhone");
    if (n && !n.value) n.value = prof.name || "";
    if (p && !p.value) p.value = prof.phone || "";
  }
  const fb = document.getElementById("expBookingFeedback");
  if (fb) fb.innerHTML = "";
  if (modal) modal.hidden = false;
}

function closeExpertBookingModal() {
  const modal = document.getElementById("expertBookingModal");
  if (modal) modal.hidden = true;
}
