(function () {
  const S = window.DOPPEL_PHONE;
  const root = document.getElementById("doppel-phone-root");
  if (!S || !root) return;

  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const THEMES = {
    aurora: { bg: "#f4f7fb", card: "#ffffff", text: "#142033", sub: "#5d6f89", accent: "#0ea5e9", border: "#dce6f2", bar: "#e8f0fa", pill: "#e0f2fe", dark: false },
    sim_zone: { bg: "#f8f6f1", card: "#ffffff", text: "#26231e", sub: "#6f695f", accent: "#2f855a", border: "#e6e0d4", bar: "#efeae0", pill: "#e6f4ea", dark: false },
    switching: { bg: "#141115", card: "#1e1920", text: "#f5e9ec", sub: "#b89ca4", accent: "#f59e0b", border: "#452d36", bar: "#271b20", pill: "#3a2515", dark: true },
    geflich: { bg: "#f2f7f4", card: "#ffffff", text: "#16261d", sub: "#526b5c", accent: "#059669", border: "#d6e6dc", bar: "#e3efe8", pill: "#d1fae5", dark: false },
    north: { bg: "#0f141c", card: "#171e29", text: "#e6edf5", sub: "#8b9bb0", accent: "#38bdf8", border: "#263244", bar: "#131922", pill: "#1c2b3d", dark: true },
    buffer: { bg: "#161513", card: "#201e1b", text: "#e8e2d8", sub: "#9e9588", accent: "#d97706", border: "#38332c", bar: "#1b1916", pill: "#302619", dark: true }
  };
  const T = THEMES[S.netMode] || THEMES.geflich;

  const style = document.createElement("style");
  style.textContent = `
    #doppel-phone-root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:430px;margin:8px auto;color:${T.text};line-height:1.45}
    .dp-shell{background:${T.bg};border:1px solid ${T.border};border-radius:20px;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,${T.dark ? ".45" : ".12"})}
    .dp-status{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:${T.bar};font-size:11px;font-weight:600;color:${T.sub};border-bottom:1px solid ${T.border}}
    .dp-alert{padding:8px 12px;background:${T.dark ? "#3b1d22" : "#fef2f2"};color:${T.dark ? "#fca5a5" : "#b91c1c"};font-size:12px;font-weight:600;border-bottom:1px solid ${T.border}}
    .dp-body{padding:10px;max-height:520px;overflow-y:auto}
    .dp-nav{display:grid;grid-template-columns:repeat(4,1fr);background:${T.bar};border-top:1px solid ${T.border}}
    .dp-tab{border:none;background:transparent;padding:10px 4px;font-size:11px;font-weight:600;color:${T.sub};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px}
    .dp-tab.active{color:${T.accent};box-shadow:inset 0 2px 0 ${T.accent}}
    .dp-card{background:${T.card};border:1px solid ${T.border};border-radius:12px;padding:10px 12px;margin-bottom:9px}
    .dp-pinned{background:${T.pill};border:1px solid ${T.border};border-radius:10px;padding:8px 10px;font-size:12px;margin-bottom:9px}
    .dp-subbar{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;scrollbar-width:none}
    .dp-subbar::-webkit-scrollbar{display:none}
    .dp-pill{flex:0 0 auto;border:1px solid ${T.border};background:${T.card};color:${T.sub};border-radius:999px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer}
    .dp-pill.active{background:${T.accent};color:#fff;border-color:${T.accent}}
    .dp-meta{font-size:11px;color:${T.sub};display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:4px}
    .dp-subname{color:${T.accent};font-weight:700}
    .dp-flair{background:${T.pill};color:${T.text};padding:1px 6px;border-radius:6px;font-size:10px;font-weight:600}
    .dp-title{font-size:14px;font-weight:700;margin:2px 0 5px}
    .dp-text{font-size:12.5px;white-space:pre-line;margin:0}
    .dp-actions{display:flex;gap:8px;margin-top:8px;padding-top:7px;border-top:1px solid ${T.border}}
    .dp-btn{border:1px solid ${T.border};background:${T.bar};color:${T.text};border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
    .dp-btn.voted{background:${T.accent};color:#fff;border-color:${T.accent}}
    .dp-cmts{display:none;margin-top:8px;padding-top:8px;border-top:1px dashed ${T.border}}
    .dp-cmts.open{display:block}
    .dp-cmt{padding:6px 0 6px 8px;border-left:2px solid ${T.border};margin-bottom:6px;font-size:12px}
    .dp-cmt.hidden{opacity:.65;font-style:italic;border-left-color:#ef4444}
    .dp-reply{margin-top:5px;margin-left:10px;padding-left:8px;border-left:2px solid ${T.accent};font-size:11.5px}
    .dp-msg{display:flex;flex-direction:column;gap:3px}
    .dp-badge{display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:${T.pill};color:${T.accent}}
    .dp-map-box{position:relative;height:210px;border-radius:12px;border:1px solid ${T.border};background:${T.dark ? "#111923" : "#e6f0ea"};overflow:hidden;margin-bottom:9px}
    .dp-map-grid{position:absolute;inset:0;background-image:linear-gradient(${T.border} 1px,transparent 1px),linear-gradient(90deg,${T.border} 1px,transparent 1px);background-size:28px 28px;opacity:.45}
    .dp-offlimit{position:absolute;background:repeating-linear-gradient(45deg,rgba(239,68,68,.18),rgba(239,68,68,.18) 6px,rgba(239,68,68,.06) 6px,rgba(239,68,68,.06) 12px);border:1px dashed #ef4444;color:#ef4444;font-size:10px;font-weight:700;padding:4px 6px;border-radius:6px;max-width:54%}
    .dp-dot{position:absolute;left:50%;top:50%;width:12px;height:12px;border-radius:50%;background:#2563eb;border:2px solid #fff;transform:translate(-50%,-50%);box-shadow:0 0 0 6px rgba(37,99,235,.25)}
    .dp-pin{position:absolute;transform:translate(-50%,-50%);font-size:15px;cursor:pointer;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}
    .dp-gpslost{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(15,15,20,.82);color:#fca5a5;font-weight:700;font-size:12.5px;text-align:center;padding:12px}
    .dp-bar-wrap{height:9px;background:${T.bar};border-radius:999px;overflow:hidden;margin:6px 0}
    .dp-bar-fill{height:100%;border-radius:999px;transition:width .25s}
    .dp-empty{text-align:center;color:${T.sub};font-size:12px;padding:18px 10px}
  `;
  root.innerHTML = "";
  root.appendChild(style);

  // MODE 1: AUTO PUSH NOTIFY
  if (S.view === "notify") {
    const items = (S.notifies || []).map((n) => {
      const icon = { gov: "🏛️", med: "💉", social: "💬", msg: "📩", net: "📡" }[n.kind] || "🔔";
      return `<div class="dp-card">
        <div class="dp-meta"><span>${icon} <b>${esc(n.app)}</b></span><span>• ${esc(n.time || "Vừa xong")}</span></div>
        <div class="dp-title">${esc(n.title)}</div>
        ${(n.lines || []).map((l) => `<p class="dp-text" style="margin-top:3px">${esc(l)}</p>`).join("")}
        ${n.badge ? `<span class="dp-badge">${esc(n.badge)}</span>` : ""}
      </div>`;
    }).join("");
    root.insertAdjacentHTML("beforeend", `<div class="dp-shell">
      <div class="dp-status"><span>📶 ${esc(S.carrier)}</span><span>${esc(S.clock)} • 🔋 ${esc(S.battery ?? 85)}%</span></div>
      <div class="dp-body">${items}</div>
    </div>`);
    return;
  }

  // MODE 2: FULL SMARTPHONE UI
  let activeTab = S.activeTab || "feed";
  let activeSub = "ALL";
  const voteState = {};
  const openCmts = {};

  const defaultSubs =
    S.netMode === "aurora" ? ["r/AuroraLiving", "r/GlassBotanicals", "r/SpireNotices"]
    : S.netMode === "sim_zone" ? ["r/TownSquare", "r/HillsideMarket", "r/ClinicUpdates"]
    : ["r/GeflichLife", "r/NorthCoast", "r/AITA", "r/tifu", "r/CasualConversation", "r/glitchinthematrix", "r/nosleep"];
  const baseSubs = Array.isArray(S.subs) && S.subs.length ? S.subs : defaultSubs;
  const allSubs = Array.from(new Set([...baseSubs, ...(S.posts || []).map((p) => p.sub).filter(Boolean)]));

  const shell = document.createElement("div");
  shell.className = "dp-shell";
  root.appendChild(shell);

  function renderMsgs() {
    if (!Array.isArray(S.msgs)) return `<div class="dp-empty">Chưa tải hộp thư.<br>Gõ <code>/phone</code> hoặc <code>/msg</code> để mở tin nhắn.</div>`;
    if (!S.msgs.length) return `<div class="dp-empty">Không có tin nhắn mới.</div>`;
    return S.msgs.map((m) => {
      const tag = m.status === "unread" ? "🔵 Mới" : m.status === "missed" ? "🔴 Nhỡ" : m.status === "invalid" ? "⚠️ Không tồn tại" : "";
      return `<div class="dp-card dp-msg">
        <div class="dp-meta"><b style="color:${T.text}">${esc(m.from)}</b><span>• ${esc(m.time)}</span>${tag ? `<span>• ${tag}</span>` : ""}</div>
        <p class="dp-text">${esc(m.text)}</p>
      </div>`;
    }).join("");
  }

  function renderFeed() {
    if (!Array.isArray(S.posts)) {
      return `<div class="dp-empty">Chưa tải bảng tin.<br>Gõ <code>/feed</code> để lướt mạng xã hội.</div>`;
    }
    const pinned = S.feedPinned ? `<div class="dp-pinned">📌 ${esc(S.feedPinned)}</div>` : "";
    const pills = `<div class="dp-subbar">
      <button class="dp-pill ${activeSub === "ALL" ? "active" : ""}" data-sub="ALL">Tất cả</button>
      ${allSubs.map((s) => `<button class="dp-pill ${activeSub === s ? "active" : ""}" data-sub="${esc(s)}">${esc(s)}</button>`).join("")}
    </div>`;
    const posts = S.posts.map((p, idx) => ({ p, idx })).filter(({ p }) => activeSub === "ALL" || p.sub === activeSub);
    if (!posts.length) {
      const cmdHint = activeSub === "ALL" ? "/feed" : `/feed ${esc(activeSub)}`;
      return pinned + pills + `<div class="dp-empty">Chưa tải bài mới trong mục này.<br>Gõ <code>${cmdHint}</code> để lướt thêm.</div>`;
    }
    const cards = posts.map(({ p, idx }) => {
      const cmts = p.comments || [];
      const totalCmts = cmts.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);
      const v = (Number(p.votes) || 0) + (voteState[idx] ? 1 : 0);
      const isOpen = !!openCmts[idx];
      const cmtHtml = cmts.map((c) => {
        const repHtml = (c.replies || []).map((r) =>
          `<div class="dp-reply"><b>${esc(r.user)}</b> ${r.time ? `<span style="color:${T.sub}">• ${esc(r.time)}</span>` : ""}<br>${esc(r.text)}</div>`
        ).join("");
        return `<div class="dp-cmt ${c.hidden ? "hidden" : ""}">
          <div><b>${esc(c.user)}</b> ${c.time ? `<span style="color:${T.sub}">• ${esc(c.time)}</span>` : ""} ${c.votes != null ? `<span style="color:${T.sub}">• ▲ ${esc(c.votes)}</span>` : ""}</div>
          <div>${esc(c.text)}</div>
          ${repHtml}
        </div>`;
      }).join("");
      return `<div class="dp-card">
        <div class="dp-meta">
          <span class="dp-subname">${esc(p.sub)}</span>
          <span>• ${esc(p.user)}</span>
          ${p.time ? `<span>• ${esc(p.time)}</span>` : ""}
          ${p.flair ? `<span class="dp-flair">${esc(p.flair)}</span>` : ""}
        </div>
        <div class="dp-title">${esc(p.title)}</div>
        <p class="dp-text">${esc(p.body)}</p>
        <div class="dp-actions">
          <button class="dp-btn ${voteState[idx] ? "voted" : ""}" data-vote="${idx}">▲ ${v}</button>
          <button class="dp-btn" data-toggle-cmt="${idx}">💬 ${isOpen ? "Ẩn" : "Xem"} ${totalCmts} bình luận</button>
        </div>
        <div class="dp-cmts ${isOpen ? "open" : ""}">${cmtHtml || `<div class="dp-empty">Chưa có bình luận nào.</div>`}</div>
      </div>`;
    }).join("");
    return pinned + pills + cards;
  }

  function renderMap() {
    if (!S.map) return `<div class="dp-empty">Chưa tải dữ liệu bản đồ.<br>Gõ <code>/map</code> để định vị khu vực hiện tại.</div>`;
    const M = S.map;
    const posMap = { "top-right": "top:8px;right:8px", "top-left": "top:8px;left:8px", "bottom-right": "bottom:8px;right:8px", rim: "top:6px;left:6px;right:6px;max-width:none;text-align:center" };
    const offHtml = M.offLimit ? `<div class="dp-offlimit" style="${posMap[M.offLimit.pos] || posMap["top-right"]}">🚫 ${esc(M.offLimit.label)}</div>` : "";
    const pinsHtml = !M.gpsLost ? (M.places || []).map((pl) =>
      `<div class="dp-pin" style="left:${Number(pl.x) || 50}%;top:${Number(pl.y) || 50}%" title="${esc(pl.name)}">${esc(pl.icon || "📍")}</div>`
    ).join("") : "";
    const gpsOverlay = M.gpsLost ? `<div class="dp-gpslost">⚠️ KHÔNG THỂ ĐỊNH VỊ GPS<span style="font-weight:400;font-size:11px;margin-top:4px">${esc(M.note || "Vùng nhiễu sóng hoặc khu vực cách ly")}</span></div>` : `<div class="dp-dot" title="Bạn đang ở đây"></div>`;
    const listHtml = !M.gpsLost ? (M.places || []).map((pl) =>
      `<div class="dp-card"><div class="dp-meta"><b style="color:${T.text}">${esc(pl.icon || "📍")} ${esc(pl.name)}</b><span>• ${esc(pl.type)}</span></div><p class="dp-text" style="color:${T.sub}">${esc(pl.dist)}</p></div>`
    ).join("") : "";
    return `<div class="dp-map-box"><div class="dp-map-grid"></div>${offHtml}${pinsHtml}${gpsOverlay}</div>
      <div class="dp-card"><div class="dp-title">📍 ${esc(M.currentSpot || "Không rõ vị trí")}</div><p class="dp-text" style="color:${T.sub}">${esc(M.area || "")}${M.note ? " • " + esc(M.note) : ""}</p></div>${listHtml}`;
  }

  function renderBio() {
    if (!S.bio) return `<div class="dp-empty">Chưa tải hồ sơ Bio-ID.<br>Gõ <code>/id</code> để kiểm tra thẻ định danh & lịch y tế.</div>`;
    const B = S.bio;
    const max = Number(B.medDaysMax) || 30;
    const left = Math.max(0, Number(B.medDaysLeft ?? max));
    const pct = Math.min(100, Math.round((left / max) * 100));
    const color = left === 0 ? "#ef4444" : left <= 4 ? "#f59e0b" : T.accent;
    return `<div class="dp-card">
      <div class="dp-title">🪪 ${esc(B.name || "Chưa định danh")}</div>
      <div class="dp-meta"><span>Mã: <b>${esc(B.idCode || "---")}</b></span><span>• ${esc(B.status || "")}</span></div>
      ${B.deviceNote ? `<p class="dp-text" style="color:${T.sub};margin-top:4px">📱 ${esc(B.deviceNote)}</p>` : ""}
    </div>
    <div class="dp-card">
      <div class="dp-meta"><span>💉 <b>${esc(B.medLabel || "Lịch y tế định kỳ")}</b></span></div>
      <div class="dp-bar-wrap"><div class="dp-bar-fill" style="width:${pct}%;background:${color}"></div></div>
      <div class="dp-meta"><b style="color:${color}">Còn ${left}/${max} ngày</b>${left === 0 ? "<span>• ⚠️ Quá hạn!</span>" : left <= 4 ? "<span>• Sắp đến kỳ</span>" : ""}</div>
    </div>`;
  }

  function render(preserveScroll) {
    const prevBody = shell.querySelector(".dp-body");
    const prevSubbar = shell.querySelector(".dp-subbar");
    const bodyScroll = preserveScroll && prevBody ? prevBody.scrollTop : 0;
    const subScroll = preserveScroll && prevSubbar ? prevSubbar.scrollLeft : 0;

    const content = activeTab === "msgs" ? renderMsgs() : activeTab === "map" ? renderMap() : activeTab === "id" ? renderBio() : renderFeed();
    const feedLabel = S.netMode === "aurora" ? "Aurora Net" : S.netMode === "sim_zone" ? "Town Net" : "3791 Net";
    shell.innerHTML = `
      <div class="dp-status"><span>📶 ${esc(S.carrier)}</span><span>${esc(S.clock)} • 🔋 ${esc(S.battery ?? 82)}%</span></div>
      ${S.alert ? `<div class="dp-alert">⚠️ ${esc(S.alert)}</div>` : ""}
      <div class="dp-body">${content}</div>
      <div class="dp-nav">
        <button class="dp-tab ${activeTab === "msgs" ? "active" : ""}" data-tab="msgs"><span>💬</span>Tin nhắn</button>
        <button class="dp-tab ${activeTab === "feed" ? "active" : ""}" data-tab="feed"><span>🌐</span>${feedLabel}</button>
        <button class="dp-tab ${activeTab === "map" ? "active" : ""}" data-tab="map"><span>🗺️</span>Bản đồ</button>
        <button class="dp-tab ${activeTab === "id" ? "active" : ""}" data-tab="id"><span>🪪</span>Bio-ID</button>
      </div>`;

    if (preserveScroll) {
      const nextBody = shell.querySelector(".dp-body");
      const nextSubbar = shell.querySelector(".dp-subbar");
      if (nextBody) nextBody.scrollTop = bodyScroll;
      if (nextSubbar) nextSubbar.scrollLeft = subScroll;
    }
  }

  shell.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (tab) { activeTab = tab.dataset.tab; render(false); return; }
    const sub = e.target.closest("[data-sub]");
    if (sub) { activeSub = sub.dataset.sub; render(false); return; }
    const cmt = e.target.closest("[data-toggle-cmt]");
    if (cmt) { const i = cmt.dataset.toggleCmt; openCmts[i] = !openCmts[i]; render(true); return; }
    const vt = e.target.closest("[data-vote]");
    if (vt) { const i = vt.dataset.vote; voteState[i] = !voteState[i]; render(true); return; }
  });

  render(false);
})();
