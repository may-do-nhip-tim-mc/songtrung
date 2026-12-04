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
    aurora:    { bg: "#f4f7fb", card: "#ffffff", text: "#142033", sub: "#5d6f89", accent: "#0ea5e9", border: "#dce6f2", bar: "#e8f0fa", pill: "#e0f2fe", dark: false },
    sim_zone:  { bg: "#f8f6f1", card: "#ffffff", text: "#26231e", sub: "#6f695f", accent: "#2f855a", border: "#e6e0d4", bar: "#efeae0", pill: "#e6f4ea", dark: false },
    switching: { bg: "#141115", card: "#1e1920", text: "#f5e9ec", sub: "#b89ca4", accent: "#f59e0b", border: "#452d36", bar: "#271b20", pill: "#3a2515", dark: true  },
    geflich:   { bg: "#f2f7f4", card: "#ffffff", text: "#16261d", sub: "#526b5c", accent: "#059669", border: "#d6e6dc", bar: "#e3efe8", pill: "#d1fae5", dark: false },
    north:     { bg: "#0f141c", card: "#171e29", text: "#e6edf5", sub: "#8b9bb0", accent: "#38bdf8", border: "#263244", bar: "#131922", pill: "#1c2b3d", dark: true  },
    buffer:    { bg: "#161513", card: "#201e1b", text: "#e8e2d8", sub: "#9e9588", accent: "#d97706", border: "#38332c", bar: "#1b1916", pill: "#302619", dark: true  }
  };
  const T = THEMES[S.netMode] || THEMES.geflich;

  const MAP_PALETTES = {
    north:     { land: "#17202b", block: "#1f2a38", park: "#18332c", water: "#122a44", minor: "#263344", majorCase: "#0d131a", majorFill: "#475970", rail: "#38bdf8", label: "#cbd5e1", areaLabel: "#7d90a8" },
    switching: { land: "#1b161d", block: "#261f29", park: "#212e27", water: "#1b2636", minor: "#342838", majorCase: "#100c12", majorFill: "#5c4a63", rail: "#f59e0b", label: "#e2d4d9", areaLabel: "#9e8591" },
    buffer:    { land: "#1c1a17", block: "#26231e", park: "#232e22", water: "#182936", minor: "#332e26", majorCase: "#110f0d", majorFill: "#5c5245", rail: "#d97706", label: "#d6cec2", areaLabel: "#9c907f" },
    aurora:    { land: "#eef4fa", block: "#e1ebf5", park: "#d1f0e2", water: "#cde5fb", minor: "#ffffff", majorCase: "#cbd9e8", majorFill: "#ffffff", rail: "#0ea5e9", label: "#334e68", areaLabel: "#6b84a0" },
    geflich:   { land: "#edf5ef", block: "#dfece3", park: "#c4e8cf", water: "#c1e3f5", minor: "#ffffff", majorCase: "#c7dcd0", majorFill: "#ffffff", rail: "#059669", label: "#244734", areaLabel: "#567d67" },
    sim_zone:  { land: "#f4f1ea", block: "#e8e3d8", park: "#d4e8cf", water: "#cde3ee", minor: "#ffffff", majorCase: "#d9d2c3", majorFill: "#ffffff", rail: "#2f855a", label: "#4a443a", areaLabel: "#82796b" }
  };
  const MP = MAP_PALETTES[S.netMode] || MAP_PALETTES.geflich;

  const DEFAULT_LAYOUT = {
    aurora: "dome",
    geflich: "river",
    north: "harbor",
    sim_zone: "suburb",
    buffer: "corridor",
    switching: "corridor"
  };

  const DEFAULT_ROADS = {
    dome:     ["Đại Lộ Vườn Kính", "Vành Đai Vòm B", "Trục Cực Quang", "AURORA DOME"],
    river:    ["Đ. Ven Sông Hạ Lưu", "Cầu Sinh Thái", "Đại Lộ Rừng Mưa", "KHU HẠ LƯU"],
    harbor:   ["Đại Lộ Duyên Hải", "Đ. Cảng Bắc", "Tuyến Liên Bang", "KHU CẢNG BẮC"],
    suburb:   ["Phố Quảng Trường", "Đ. Đồi Nam", "Vành Đai Xanh", "TRUNG TÂM THỊ TRẤN"],
    corridor: ["Quốc Lộ Vùng Đệm", "Đ. Trạm Kiểm Soát", "Lối Vành Đai", "VÙNG ĐỆM BIÊN GIỚI"],
    transit:  ["Tuyến Ngầm Vượt Biển", "Đại Lộ Nhà Ga", "Cầu Nối Khu B", "GA LIÊN BÁN CẦU"]
  };

  const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));

  const style = document.createElement("style");
  style.textContent = `
    #doppel-phone-root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:430px;margin:8px auto;color:${T.text};line-height:1.45}
    .dp-shell{background:${T.bg};border:1px solid ${T.border};border-radius:20px;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,${T.dark ? ".45" : ".12"})}
    .dp-status{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:${T.bar};font-size:11px;font-weight:600;color:${T.sub};border-bottom:1px solid ${T.border}}
    .dp-sig{display:inline-flex;align-items:flex-end;gap:2px;height:11px;margin-right:5px;vertical-align:-1px}
    .dp-sig i{display:block;width:2.5px;border-radius:1.5px;background:currentColor}
    .dp-alert{padding:8px 12px;background:${T.dark ? "#1b283d" : "#fef2f2"};color:${T.dark ? "#93c5fd" : "#b91c1c"};font-size:12px;font-weight:600;border-bottom:1px solid ${T.border}}
    .dp-body{padding:10px;max-height:540px;overflow-y:auto}
    .dp-nav{display:grid;grid-template-columns:repeat(4,1fr);background:${T.bar};border-top:1px solid ${T.border}}
    .dp-tab{border:none;background:transparent;padding:10px 4px;font-size:11px;font-weight:600;color:${T.sub};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px}
    .dp-tab.active{color:${T.accent};box-shadow:inset 0 2px 0 ${T.accent}}
    .dp-card{background:${T.card};border:1px solid ${T.border};border-radius:12px;padding:10px 12px;margin-bottom:9px;transition:border-color .15s}
    .dp-card.hl{border-color:${T.accent};box-shadow:0 0 0 1px ${T.accent}}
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

    /* === GOOGLE MAPS STYLE MAP === */
    .dp-map-search{display:flex;justify-content:space-between;align-items:center;gap:8px;background:${T.card};border:1px solid ${T.border};border-radius:999px;padding:6px 8px 6px 12px;margin-bottom:9px;font-size:12px;color:${T.sub}}
    .dp-map-live{background:${T.pill};color:${T.accent};font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:.3px;white-space:nowrap}
    .dp-map-box{position:relative;height:250px;border-radius:14px;border:1px solid ${T.border};background:${MP.land};overflow:hidden;margin-bottom:9px}
    .dp-map-canvas{position:absolute;inset:0;transition:transform .24s ease}
    .dp-map-svg,.dp-route-svg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    .dp-route-svg{z-index:2}
    .dp-offlimit{position:absolute;z-index:5;background:repeating-linear-gradient(45deg,rgba(239,68,68,.20),rgba(239,68,68,.20) 6px,rgba(239,68,68,.07) 6px,rgba(239,68,68,.07) 12px);border:1px dashed #ef4444;color:${T.dark ? "#fca5a5" : "#dc2626"};font-size:10px;font-weight:700;padding:4px 7px;border-radius:7px;max-width:56%;backdrop-filter:blur(2px)}
    .dp-user-wrap{position:absolute;transform:translate(-50%,-50%);z-index:4;display:flex;flex-direction:column;align-items:center;pointer-events:none}
    .dp-user-wrap.flip{flex-direction:column-reverse}
    .dp-dot{width:14px;height:14px;border-radius:50%;background:#2563eb;border:2.5px solid #fff;box-shadow:0 0 0 6px rgba(37,99,235,.28),0 2px 6px rgba(0,0,0,.4);animation:dpPulse 2.2s infinite}
    .dp-user-pill{margin-top:5px;background:#2563eb;color:#fff;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.35)}
    .dp-user-wrap.flip .dp-user-pill{margin-top:0;margin-bottom:5px}
    @keyframes dpPulse{0%,100%{box-shadow:0 0 0 5px rgba(37,99,235,.32),0 2px 6px rgba(0,0,0,.35)}50%{box-shadow:0 0 0 11px rgba(37,99,235,.08),0 2px 6px rgba(0,0,0,.35)}}
    .dp-pin{position:absolute;z-index:3;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:${T.card};border:1.5px solid ${T.accent};display:flex;align-items:center;justify-content:center;font-size:12px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .15s,background .15s}
    .dp-pin:hover,.dp-pin.sel{transform:translate(-50%,-50%) scale(1.18);background:${T.pill};z-index:6}
    .dp-map-ctrls{position:absolute;right:9px;bottom:9px;z-index:6;display:flex;flex-direction:column;gap:5px}
    .dp-map-ctrl{width:28px;height:28px;border-radius:8px;border:1px solid ${T.border};background:${T.dark ? "rgba(23,30,41,.92)" : "rgba(255,255,255,.94)"};color:${T.text};font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.22)}
    .dp-map-ctrl:active{transform:scale(.94)}
    .dp-gpslost{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(15,15,20,.84);color:#fca5a5;font-weight:700;font-size:12.5px;text-align:center;padding:14px}

    .dp-bar-wrap{height:9px;background:${T.bar};border-radius:999px;overflow:hidden;margin:6px 0}
    .dp-bar-fill{height:100%;border-radius:999px;transition:width .25s}
    .dp-empty{text-align:center;color:${T.sub};font-size:12px;padding:18px 10px}
  `;
  root.innerHTML = "";
  root.appendChild(style);
  const carrierLow = String(S.carrier || "").toLowerCase();
  const sigCount =
    typeof S.signalBars === "number" ? clamp(S.signalBars, 0, 4)
    : S.netMode === "switching" || carrierLow.includes("chuyển") ? 1
    : S.netMode === "buffer" || carrierLow.includes("yếu") ? 2
    : carrierLow.includes("mất sóng") || carrierLow.includes("không có") ? 0
    : 4;
  const sigHtml = `<span class="dp-sig">${[4, 6, 9, 11].map((h, i) =>
    `<i style="height:${h}px;opacity:${i < sigCount ? 1 : 0.25}"></i>`
  ).join("")}</span>`;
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
      <div class="dp-status"><span>${sigHtml} ${esc(S.carrier)}</span><span>${esc(S.clock)} • 🔋 ${esc(S.battery ?? 85)}%</span></div>
      <div class="dp-body">${items}</div>
    </div>`);
    return;
  }

  // MODE 2: FULL SMARTPHONE UI
  let activeTab = S.activeTab || "feed";
  let activeSub = "ALL";
  let mapZoom = 1;
  let selectedPin = -1;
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

  function resolveLayout(M) {
    if (M.layout && DEFAULT_ROADS[M.layout]) return M.layout;
    if (M.scope === "small_town") return "suburb";
    if (M.scope === "buffer") return "corridor";
    return DEFAULT_LAYOUT[S.netMode] || "harbor";
  }

  function buildRoadSvg(M) {
    const layout = resolveLayout(M);
    const def = DEFAULT_ROADS[layout] || DEFAULT_ROADS.harbor;
    const rList = Array.isArray(M.roads) && M.roads.length ? M.roads : def;
    const r1 = esc(rList[0] || def[0]);
    const r2 = esc(rList[1] || def[1]);
    const r3 = esc(rList[2] || def[2]);
    const areaTxt = esc((rList[3] || (M.area ? String(M.area).split("•")[0].trim() : def[3])).toUpperCase()).slice(0, 22);

    let bgLayer = "", minorLayer = "", majorPath = "", extraLayer = "", labelLayer = "";

    if (layout === "dome") {
      bgLayer = `
        <circle cx="190" cy="120" r="112" fill="none" stroke="${MP.water}" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="122" cy="70" r="24" fill="${MP.park}"/>
        <circle cx="262" cy="164" r="22" fill="${MP.park}"/>
        <circle cx="190" cy="120" r="22" fill="${MP.block}"/>
        <g fill="${MP.block}">
          <rect x="44" y="98" width="34" height="24" rx="10"/><rect x="302" y="100" width="36" height="24" rx="10"/>
          <rect x="172" y="20" width="36" height="20" rx="8"/><rect x="172" y="198" width="36" height="20" rx="8"/>
        </g>`;
      minorLayer = `<circle cx="190" cy="120" r="56" fill="none"/><circle cx="190" cy="120" r="94" fill="none"/>`;
      majorPath = `M-10,120 L390,120 M190,-10 L190,250 M62,-10 L318,250 M318,-10 L62,250`;
      labelLayer = `
        <text x="242" y="114" fill="${MP.label}" font-size="9">${r1}</text>
        <text x="86" y="54" fill="${MP.label}" font-size="8.5" transform="rotate(42 86 54)">${r2}</text>
        <text x="196" y="42" fill="${MP.label}" font-size="8.5">${r3}</text>
        <text x="236" y="142" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    } else if (layout === "river") {
      bgLayer = `
        <path d="M-10,192 Q95,152 195,182 T395,148 L395,250 L-10,250 Z" fill="${MP.water}" opacity=".95"/>
        <rect x="26" y="24" width="68" height="40" rx="14" fill="${MP.park}"/>
        <circle cx="294" cy="64" r="28" fill="${MP.park}"/>
        <g fill="${MP.block}">
          <rect x="116" y="28" width="44" height="28" rx="6"/><rect x="178" y="34" width="48" height="26" rx="6"/>
          <rect x="44" y="96" width="42" height="28" rx="6"/><rect x="220" y="96" width="44" height="30" rx="6"/>
          <rect x="122" y="110" width="36" height="24" rx="6"/>
        </g>`;
      minorLayer = `M0,66 L380,66 M0,136 L380,124 M74,0 L74,175 M166,0 L166,178 M268,0 L268,168`;
      majorPath = `M-10,154 Q105,126 205,148 T390,118 M112,-10 L108,250 M274,-10 L292,250 M-10,82 Q180,74 390,94`;
      labelLayer = `
        <text x="18" y="144" fill="${MP.label}" font-size="9" transform="rotate(-11 18 144)">${r1}</text>
        <text x="116" y="198" fill="${MP.label}" font-size="9">${r2}</text>
        <text x="210" y="79" fill="${MP.label}" font-size="9" transform="rotate(4 210 79)">${r3}</text>
        <text x="242" y="220" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    } else if (layout === "suburb") {
      bgLayer = `
        <rect x="0" y="0" width="380" height="22" fill="${MP.park}" opacity=".75"/>
        <rect x="0" y="218" width="380" height="22" fill="${MP.park}" opacity=".75"/>
        <rect x="150" y="88" width="80" height="64" rx="14" fill="${MP.park}"/>
        <g fill="${MP.block}">
          <rect x="26" y="36" width="34" height="26" rx="4"/><rect x="74" y="36" width="34" height="26" rx="4"/>
          <rect x="272" y="36" width="36" height="26" rx="4"/><rect x="322" y="36" width="34" height="26" rx="4"/>
          <rect x="26" y="176" width="34" height="26" rx="4"/><rect x="74" y="176" width="34" height="26" rx="4"/>
          <rect x="272" y="176" width="36" height="26" rx="4"/><rect x="322" y="176" width="34" height="26" rx="4"/>
        </g>`;
      minorLayer = `M0,74 L380,74 M0,166 L380,166 M66,22 L66,218 M126,22 L126,218 M254,22 L254,218 M314,22 L314,218`;
      majorPath = `M-10,120 L166,120 M214,120 L390,120 M190,-10 L190,96 M190,144 L190,250 M190,96 A24,24 0 1,0 190.1,96 Z`;
      labelLayer = `
        <text x="228" y="114" fill="${MP.label}" font-size="9">${r1}</text>
        <text x="196" y="54" fill="${MP.label}" font-size="9">${r2}</text>
        <text x="20" y="114" fill="${MP.label}" font-size="9">${r3}</text>
        <text x="142" y="210" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    } else if (layout === "corridor") {
      bgLayer = `
        <path d="M-10,0 L160,0 L95,240 L-10,240 Z" fill="${MP.park}" opacity=".5"/>
        <path d="M295,0 L390,0 L390,240 L250,240 Z" fill="${MP.park}" opacity=".45"/>
        <g fill="${MP.block}">
          <rect x="166" y="102" width="32" height="22" rx="4"/><rect x="226" y="142" width="28" height="20" rx="4"/>
        </g>`;
      minorLayer = `M120,68 L280,68 M95,180 L250,180`;
      majorPath = `M-10,210 Q130,150 205,112 T390,28 M122,-10 L214,250`;
      labelLayer = `
        <text x="228" y="88" fill="${MP.label}" font-size="9.5" transform="rotate(-24 228 88)">${r1}</text>
        <text x="136" y="52" fill="${MP.label}" font-size="9" transform="rotate(66 136 52)">${r2}</text>
        <text x="24" y="196" fill="${MP.label}" font-size="8.5" transform="rotate(-22 24 196)">${r3}</text>
        <text x="234" y="218" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    } else if (layout === "transit") {
      bgLayer = `
        <path d="M-10,162 L390,162 L390,245 L-10,245 Z" fill="${MP.water}" opacity=".85"/>
        <g fill="${MP.block}">
          <rect x="28" y="24" width="54" height="32" rx="5"/><rect x="148" y="18" width="84" height="36" rx="6"/>
          <rect x="286" y="24" width="60" height="32" rx="5"/>
        </g>`;
      minorLayer = `M0,66 L380,66 M96,0 L96,158 M190,0 L190,158 M284,0 L284,158`;
      majorPath = `M-10,104 L390,104 M190,-10 L190,245`;
      extraLayer = `<path d="M-10,136 L390,136" stroke="${MP.rail}" stroke-width="3" stroke-dasharray="10 5" fill="none" opacity=".9"/>`;
      labelLayer = `
        <text x="16" y="130" fill="${MP.rail}" font-size="9">${r1}</text>
        <text x="218" y="96" fill="${MP.label}" font-size="9">${r2}</text>
        <text x="196" y="42" fill="${MP.label}" font-size="8.5">${r3}</text>
        <text x="240" y="206" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    } else {
      // harbor (default North — sát ảnh mẫu)
      bgLayer = `
        <path d="M332,-10 Q314,72 336,146 T318,250 L390,250 L390,-10 Z" fill="${MP.water}" opacity=".94"/>
        <rect x="112" y="34" width="66" height="44" rx="12" fill="${MP.park}"/>
        <circle cx="38" cy="182" r="26" fill="${MP.park}"/>
        <g fill="${MP.block}">
          <rect x="18" y="18" width="46" height="28" rx="4"/><rect x="20" y="96" width="38" height="24" rx="4"/>
          <rect x="210" y="16" width="42" height="26" rx="4"/><rect x="266" y="18" width="44" height="34" rx="4"/>
          <rect x="78" y="148" width="42" height="30" rx="4"/><rect x="166" y="162" width="44" height="26" rx="4"/>
          <rect x="278" y="96" width="34" height="36" rx="4"/>
        </g>`;
      minorLayer = `M0,48 L380,48 M0,104 L380,104 M0,178 L380,178 M0,214 L380,214 M52,0 L52,240 M116,0 L116,240 M188,0 L188,240 M262,0 L262,240 M312,0 L312,240`;
      majorPath = `M-10,162 L190,116 L390,58 M68,-10 L190,116 L262,250 M246,-10 L190,116 L132,250 M-10,76 L190,116 L390,152`;
      labelLayer = `
        <text x="274" y="88" fill="${MP.label}" font-size="9.5" transform="rotate(-16 274 88)">${r1}</text>
        <text x="82" y="72" fill="${MP.label}" font-size="9.5" transform="rotate(44 82 72)">${r2}</text>
        <text x="16" y="106" fill="${MP.label}" font-size="9" transform="rotate(11 16 106)">${r3}</text>
        <text x="236" y="138" fill="${MP.areaLabel}" font-size="8.5" letter-spacing="1">${areaTxt}</text>`;
    }

    const minorEl = minorLayer.startsWith("<") ? minorLayer : `<path d="${minorLayer}" fill="none"/>`;
    return `<svg class="dp-map-svg" viewBox="0 0 380 240" preserveAspectRatio="xMidYMid slice">
      <rect width="380" height="240" fill="${MP.land}"/>
      ${bgLayer}
      <g stroke="${MP.minor}" stroke-width="1.6" opacity=".88">${minorEl}</g>
      <g stroke="${MP.majorCase}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${majorPath}"/></g>
      <g stroke="${MP.majorFill}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${majorPath}"/></g>
      ${extraLayer}
      <g font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-weight="600">${labelLayer}</g>
    </svg>`;
  }

  function buildWalkedSvg(M, ux, uy) {
    if (M.gpsLost || !Array.isArray(M.walked) || M.walked.length < 2) return "";
    const pts = M.walked.map((pt) => `${clamp(pt[0], 4, 96)},${clamp(pt[1], 4, 96)}`);
    const last = M.walked[M.walked.length - 1];
    if (Math.abs(last[0] - ux) > 1 || Math.abs(last[1] - uy) > 1) pts.push(`${ux},${uy}`);
    return `<svg class="dp-route-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polyline points="${pts.join(" ")}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 4" vector-effect="non-scaling-stroke" opacity=".85"/>
    </svg>`;
  }

  function renderMap() {
    if (!S.map) return `<div class="dp-empty">Chưa tải dữ liệu bản đồ.<br>Gõ <code>/map</code> để định vị khu vực hiện tại.</div>`;
    const M = S.map;
    const ux = M.userPos && M.userPos.x != null ? clamp(M.userPos.x, 8, 92) : 50;
    const uy = M.userPos && M.userPos.y != null ? clamp(M.userPos.y, 12, 86) : 50;
    const flipPill = uy > 74 ? " flip" : "";

    const posMap = {
      "top-right": "top:8px;right:8px",
      "top-left": "top:8px;left:8px",
      "bottom-left": "bottom:8px;left:8px",
      "bottom-right": "bottom:8px;right:46px",
      rim: "top:6px;left:6px;right:6px;max-width:none;text-align:center"
    };
    const liveBadge = M.gpsLost
      ? "MẤT TÍN HIỆU"
      : S.netMode === "aurora" ? "NỘI BỘ 7.0"
      : S.netMode === "sim_zone" ? "NỘI BỘ 5G"
      : "GPS TRỰC TIẾP";

    const offHtml = M.offLimit ? `<div class="dp-offlimit" style="${posMap[M.offLimit.pos] || posMap["top-right"]}">🚫 ${esc(M.offLimit.label)}</div>` : "";
    const pinsHtml = !M.gpsLost ? (M.places || []).map((pl, idx) =>
      `<button type="button" class="dp-pin ${selectedPin === idx ? "sel" : ""}" data-pin="${idx}" style="left:${clamp(pl.x, 8, 92)}%;top:${clamp(pl.y, 12, 88)}%" title="${esc(pl.name)}">${esc(pl.icon || "📍")}</button>`
    ).join("") : "";

    const userMarker = !M.gpsLost ? `<div class="dp-user-wrap${flipPill}" style="left:${ux}%;top:${uy}%"><div class="dp-dot"></div><div class="dp-user-pill">Bạn đang ở đây</div></div>` : "";
    const gpsOverlay = M.gpsLost ? `<div class="dp-gpslost">⚠️ KHÔNG THỂ ĐỊNH VỊ GPS<span style="font-weight:400;font-size:11px;margin-top:4px">${esc(M.note || "Vùng nhiễu sóng hoặc khu vực cách ly")}</span></div>` : "";
    const ctrlsHtml = !M.gpsLost ? `<div class="dp-map-ctrls"><button class="dp-map-ctrl" data-map-zoom="in" title="Phóng to">+</button><button class="dp-map-ctrl" data-map-zoom="reset" title="Toàn khu vực">◎</button></div>` : "";

    const listHtml = !M.gpsLost ? (M.places || []).map((pl, idx) =>
      `<div class="dp-card ${selectedPin === idx ? "hl" : ""}" data-pin="${idx}" style="cursor:pointer"><div class="dp-meta"><b style="color:${T.text}">${esc(pl.icon || "📍")} ${esc(pl.name)}</b><span>• ${esc(pl.type)}</span></div><p class="dp-text" style="color:${T.sub}">${esc(pl.dist)}</p></div>`
    ).join("") : "";

    return `
      <div class="dp-map-search">
        <span>🔍 Bản đồ khu vực</span>
        <span class="dp-map-live">${liveBadge}</span>
      </div>
      <div class="dp-map-box">
        <div class="dp-map-canvas" style="transform-origin:${ux}% ${uy}%;transform:scale(${mapZoom})">
          ${buildRoadSvg(M)}
          ${buildWalkedSvg(M, ux, uy)}
          ${pinsHtml}
          ${userMarker}
        </div>
        ${offHtml}
        ${ctrlsHtml}
        ${gpsOverlay}
      </div>
      <div class="dp-card"><div class="dp-title">📍 ${esc(M.currentSpot || "Vị trí hiện tại")}</div><p class="dp-text" style="color:${T.sub}">${esc(M.area || "")}${M.note ? " • " + esc(M.note) : ""}</p></div>
      ${listHtml}`;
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
      <div class="dp-status"><span>${sigHtml} ${esc(S.carrier)}</span><span>${esc(S.clock)} • 🔋 ${esc(S.battery ?? 82)}%</span></div>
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
    const pin = e.target.closest("[data-pin]");
    if (pin) { const i = Number(pin.dataset.pin); selectedPin = selectedPin === i ? -1 : i; render(true); return; }
    const mz = e.target.closest("[data-map-zoom]");
    if (mz) {
      if (mz.dataset.mapZoom === "in") mapZoom = mapZoom >= 1.6 ? 1 : Number((mapZoom + 0.3).toFixed(1));
      else mapZoom = 1;
      render(true);
      return;
    }
  });

  render(false);
})();
