"use strict";

/* SafePin BD: crowdsourced safety map for Bangladesh.
   Demo mode (no Supabase config): reports live in localStorage on this device.
   Live mode: reports come from Supabase REST, see supabase/schema.sql. */

const CFG = window.SAFEPIN_CONFIG || {};
const LIVE = Boolean(CFG.supabaseUrl && CFG.supabaseAnonKey);

const CATEGORIES = {
  theft:      { icon: "💰", color: "#d92d20", days: 90,  bn: "চুরি / ছিনতাই", en: "Theft / Snatching" },
  harassment: { icon: "😠", color: "#f79009", days: 30,  bn: "হয়রানি / দুর্ব্যবহার", en: "Harassment / Misbehavior" },
  accident:   { icon: "🚗", color: "#eab308", days: 14,  bn: "দুর্ঘটনা", en: "Accident" },
  suspicious: { icon: "👀", color: "#7c3aed", days: 7,   bn: "সন্দেহজনক আচরণ", en: "Suspicious Activity" },
  scam:       { icon: "📱", color: "#2563eb", days: 90,  bn: "প্রতারণা", en: "Scam / Fraud" },
  unsafe:     { icon: "🌑", color: "#374151", days: 180, bn: "অন্ধকার / অনিরাপদ রাস্তা", en: "Dark / Unsafe Road" },
  other:      { icon: "⚠️", color: "#0b7a4b", days: 30,  bn: "অন্যান্য", en: "Other" }
};

const I18N = {
  bn: {
    tagline: "বাংলাদেশের নিরাপত্তা মানচিত্র", emergency: "জরুরি: ৯৯৯", report: "রিপোর্ট করুন",
    demoText: "ডেমো মোড: নমুনা পিন দেখানো হচ্ছে। ডাটাবেস যুক্ত না হওয়া পর্যন্ত রিপোর্ট শুধু এই ডিভাইসেই সেভ হবে।",
    panelTitle: "আপনার এলাকায় কী ঘটেছে?",
    panelSub: "মানচিত্রে পিন দেখে সতর্ক থাকুন। নিজে কিছু দেখলে জায়গাটি পিন করে অন্যদের জানান।",
    statReports: "রিপোর্ট", statToday: "আজ", statConfirmed: "নিশ্চিত", statHotspot: "ঝুঁকিপূর্ণ এলাকা",
    searchPh: "এলাকা বা ঘটনা খুঁজুন…", timeAll: "সব সময়", timeToday: "আজ", time7: "৭ দিন", time30: "৩০ দিন",
    recent: "সাম্প্রতিক রিপোর্ট", nearMe: "আমার কাছে", list: "তালিকা",
    rulesTitle: "রিপোর্টের নিয়ম",
    rule1: "শুধু নিজে দেখা বা নিশ্চিত জানা ঘটনা লিখুন।",
    rule2: "কারও নাম, ছবি, ফোন নম্বর বা বাড়ির ঠিকানা দেবেন না।",
    rule3: "রিপোর্ট সতর্কতার জন্য, অভিযোগ প্রমাণের জন্য নয়।",
    rule4: "বিপদে থাকলে আগে ৯৯৯ নম্বরে কল করুন।",
    footNote: "জনসচেতনতার জন্য তৈরি",
    pickHint: "ঘটনার জায়গায় মানচিত্রে ট্যাপ করুন", cancel: "বাতিল",
    formTitle: "ঘটনা রিপোর্ট করুন",
    pickedNote: "পিনের অবস্থান। প্রয়োজনে মানচিত্রে আবার ট্যাপ করে বদলান।", useMine: "আমার অবস্থান",
    fCategory: "ঘটনার ধরন", fTitle: "শিরোনাম", fTitlePh: "যেমন: বাসস্ট্যান্ডে মোবাইল ছিনতাই",
    fArea: "এলাকার নাম", fAreaPh: "যেমন: মিরপুর ১০, ঢাকা",
    fDesc: "কী ঘটেছিল?", fDescPh: "সময়, পরিস্থিতি ও সতর্কতার তথ্য লিখুন। কারও নাম বা ফোন নম্বর লিখবেন না।",
    fWhen: "কখন ঘটেছে?", fSeverity: "ঝুঁকির মাত্রা", sevLow: "কম", sevMed: "মাঝারি", sevHigh: "বেশি",
    fAgree: "আমি নিশ্চিত করছি, এটি আমার জানা সত্য ঘটনা এবং এতে কারও নাম, ফোন নম্বর বা বাড়ির ঠিকানা নেই।",
    fSubmit: "পিন প্রকাশ করুন",
    fNote: "রিপোর্টটি প্রথমে \"অযাচাইকৃত\" হিসেবে দেখাবে। অন্যরা নিশ্চিত করলে এটি বিশ্বাসযোগ্য হিসেবে চিহ্নিত হবে।",
    alertTitle: "এলাকা অ্যালার্ট",
    alertSub: "চালু রাখলে ঝুঁকিপূর্ণ পিনের কাছে গেলে ফোনে নোটিফিকেশন ও ভাইব্রেশন পাবেন।",
    alertRadius: "কত দূর থেকে সতর্ক করবে?",
    alertOff: "অ্যালার্ট বন্ধ আছে। আপনার অবস্থান সার্ভারে পাঠানো হয় না, ফোনেই থাকে।",
    alertOn: "অ্যালার্ট চালু। ওয়েবসাইট খোলা থাকলে ঝুঁকিপূর্ণ এলাকার কাছে গেলেই সতর্ক করব।",
    alertDenied: "লোকেশন অনুমতি পাইনি। ব্রাউজার সেটিংস থেকে লোকেশন চালু করুন।",
    alertNearest: "সবচেয়ে কাছের ঝুঁকিপূর্ণ পিন", away: "দূরে",
    alertSafe: "আপনার আশেপাশে এখন কোনো সক্রিয় রিপোর্ট নেই।",
    dangerNear: "সাবধান! আপনি একটি ঝুঁকিপূর্ণ এলাকার কাছে আছেন",
    all: "সব", unverified: "অযাচাইকৃত", community: "জনগণ নিশ্চিত করেছে", verified: "যাচাইকৃত",
    confirmBtn: "আমিও দেখেছি", confirmedBtn: "নিশ্চিত করেছেন", flagBtn: "ভুল রিপোর্ট",
    confirms: "জন নিশ্চিত করেছেন", demoTag: "নমুনা",
    empty: "এই ফিল্টারে কোনো রিপোর্ট নেই। নিজে কিছু দেখলে প্রথম রিপোর্টটি করুন।",
    published: "ধন্যবাদ! আপনার পিন প্রকাশিত হয়েছে।",
    flagged: "ধন্যবাদ, রিপোর্টটি পর্যালোচনার জন্য চিহ্নিত হয়েছে।",
    errPhone: "লেখায় ফোন নম্বর মনে হচ্ছে। কারও ব্যক্তিগত তথ্য দেওয়া যাবে না, মুছে আবার চেষ্টা করুন।",
    errBounds: "পিনটি বাংলাদেশের বাইরে মনে হচ্ছে। সঠিক জায়গায় ট্যাপ করুন।",
    errFuture: "ঘটনার সময় ভবিষ্যতে হতে পারে না।",
    errOld: "৯০ দিনের বেশি পুরনো ঘটনা রিপোর্ট করা যাবে না।",
    errSave: "সেভ করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।",
    locFail: "আপনার অবস্থান পাওয়া যায়নি। মানচিত্রে ট্যাপ করে জায়গা বেছে নিন।",
    justNow: "এইমাত্র", minAgo: "মিনিট আগে", hourAgo: "ঘণ্টা আগে", dayAgo: "দিন আগে",
    sev: { low: "কম ঝুঁকি", medium: "মাঝারি ঝুঁকি", high: "বেশি ঝুঁকি" }
  },
  en: {
    tagline: "Bangladesh Safety Map", emergency: "Emergency: 999", report: "Report",
    demoText: "Demo mode: showing sample pins. Until the database is connected, reports save only on this device.",
    panelTitle: "What happened in your area?",
    panelSub: "Check the pins and stay aware. Saw something? Pin the spot and warn others.",
    statReports: "Reports", statToday: "Today", statConfirmed: "Confirmed", statHotspot: "Hotspots",
    searchPh: "Search area or incident…", timeAll: "All time", timeToday: "Today", time7: "7 days", time30: "30 days",
    recent: "Recent reports", nearMe: "Near me", list: "List",
    rulesTitle: "Reporting rules",
    rule1: "Only report what you saw or know for sure.",
    rule2: "No names, photos, phone numbers or home addresses.",
    rule3: "Reports are for awareness, not proof of guilt.",
    rule4: "In danger? Call 999 first.",
    footNote: "Built for public awareness",
    pickHint: "Tap the map where it happened", cancel: "Cancel",
    formTitle: "Report an incident",
    pickedNote: "Pin location. Tap the map again to change it.", useMine: "Use my location",
    fCategory: "Incident type", fTitle: "Title", fTitlePh: "e.g. Phone snatched at bus stand",
    fArea: "Area name", fAreaPh: "e.g. Mirpur 10, Dhaka",
    fDesc: "What happened?", fDescPh: "Time, situation and safety tips. Do not write anyone's name or phone number.",
    fWhen: "When did it happen?", fSeverity: "Risk level", sevLow: "Low", sevMed: "Medium", sevHigh: "High",
    fAgree: "I confirm this is true to my knowledge and contains no name, phone number or home address.",
    fSubmit: "Publish pin",
    fNote: "Your report first shows as \"unverified\". When others confirm it, it becomes trusted.",
    alertTitle: "Area Alert",
    alertSub: "Keep it on and get a notification plus vibration when you go near a risky pin.",
    alertRadius: "Warn me from how far?",
    alertOff: "Alert is off. Your location never leaves your phone.",
    alertOn: "Alert is on. While this site is open, we will warn you near risky areas.",
    alertDenied: "Location permission denied. Enable location in your browser settings.",
    alertNearest: "Nearest risky pin", away: "away",
    alertSafe: "No active reports around you right now.",
    dangerNear: "Careful! You are near a risky area",
    all: "All", unverified: "Unverified", community: "Community confirmed", verified: "Verified",
    confirmBtn: "I saw this too", confirmedBtn: "You confirmed", flagBtn: "False report",
    confirms: "people confirmed", demoTag: "Sample",
    empty: "No reports match this filter. Saw something? Make the first report.",
    published: "Thank you! Your pin is published.",
    flagged: "Thanks, this report is marked for review.",
    errPhone: "That looks like a phone number. Personal information is not allowed, please remove it.",
    errBounds: "That pin looks outside Bangladesh. Tap the correct spot.",
    errFuture: "The incident time cannot be in the future.",
    errOld: "Incidents older than 90 days cannot be reported.",
    errSave: "Could not save. Check your connection and try again.",
    locFail: "Could not get your location. Tap the map to choose the spot.",
    justNow: "just now", minAgo: "min ago", hourAgo: "hours ago", dayAgo: "days ago",
    sev: { low: "Low risk", medium: "Medium risk", high: "High risk" }
  }
};

let lang = localStorage.getItem("safepin_lang") || "bn";
const t = (k) => (I18N[lang][k] ?? k);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let reports = [];
let activeCategory = "all";
let activeDays = 0;
let picked = null;
let selectedFormCategory = "theft";
let userPos = null;

const confirmedIds = new Set(JSON.parse(localStorage.getItem("safepin_confirmed") || "[]"));
const flaggedIds = new Set(JSON.parse(localStorage.getItem("safepin_flagged") || "[]"));
const saveSet = (key, set) => localStorage.setItem(key, JSON.stringify([...set]));

/* ---------- Demo seed data (clearly labelled sample pins) ---------- */
function seedReports() {
  const now = Date.now(), h = 3600e3, d = 24 * h;
  const mk = (id, category, title, area, desc, lat, lng, ago, confirms, severity) => ({
    id, category, title, area, description: desc, lat, lng,
    occurred_at: new Date(now - ago).toISOString(),
    created_at: new Date(now - ago).toISOString(),
    confirms, flags: 0, severity, status: confirms >= 3 ? "community" : "unverified", demo: true
  });
  return [
    mk("demo1", "theft", "নমুনা: বাসস্ট্যান্ডে মোবাইল ছিনতাই", "মিরপুর ১০, ঢাকা", "সন্ধ্যার পর ভিড়ের মধ্যে মোবাইল ছিনতাইয়ের ঘটনা ঘটেছে বলে জানানো হয়েছে। ফোন হাতে নিয়ে রাস্তার পাশে দাঁড়াবেন না।", 23.8069, 90.3687, 5 * h, 6, "high"),
    mk("demo2", "accident", "নমুনা: মোড়ে মোটরসাইকেল দুর্ঘটনা", "উত্তরা, ঢাকা", "ব্যস্ত মোড়ে দুর্ঘটনা ঘটেছে। এই রাস্তা দিয়ে গেলে গতি কম রাখুন।", 23.8759, 90.3795, 26 * h, 3, "medium"),
    mk("demo3", "harassment", "নমুনা: বাজারের গলিতে দুর্ব্যবহার", "ধানমন্ডি, ঢাকা", "সন্ধ্যার পর এই গলিতে পথচারীদের সঙ্গে দুর্ব্যবহারের অভিযোগ এসেছে। একা চলাচলে সতর্ক থাকুন।", 23.7461, 90.3742, 2 * d, 4, "medium"),
    mk("demo4", "suspicious", "নমুনা: রাতে সন্দেহজনক ঘোরাঘুরি", "চট্টগ্রাম", "গভীর রাতে অপরিচিত লোকজন ঘোরাঘুরি করছে বলে এলাকাবাসী জানিয়েছেন।", 22.3569, 91.7832, 9 * h, 1, "low"),
    mk("demo5", "unsafe", "নমুনা: রাস্তায় বাতি নেই, খুব অন্ধকার", "খুলনা", "এই অংশে সড়কবাতি নষ্ট। রাতে চলাচলে টর্চ ব্যবহার করুন ও সতর্ক থাকুন।", 22.8456, 89.5403, 4 * d, 8, "medium"),
    mk("demo6", "scam", "নমুনা: ভুয়া বিকাশ এজেন্ট প্রতারণা", "সিলেট", "এই এলাকায় ভুয়া এজেন্ট সেজে টাকা হাতিয়ে নেওয়ার ঘটনা ঘটেছে। পিন কাউকে দেবেন না।", 24.9045, 91.8611, 3 * d, 5, "high")
  ];
}

/* ---------- Data layer ---------- */
async function loadReports() {
  if (LIVE) {
    try {
      const res = await fetch(`${CFG.supabaseUrl}/rest/v1/reports?select=*&status=neq.removed&order=occurred_at.desc&limit=1000`, {
        headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}` }
      });
      if (!res.ok) throw new Error(res.status);
      reports = await res.json();
      return;
    } catch (e) { /* fall through to local copy */ }
  }
  const stored = localStorage.getItem("safepin_reports_v1");
  reports = stored ? JSON.parse(stored) : seedReports();
  persistLocal();
}
function persistLocal() {
  if (!LIVE) localStorage.setItem("safepin_reports_v1", JSON.stringify(reports));
}
async function saveReport(r) {
  if (LIVE) {
    const res = await fetch(`${CFG.supabaseUrl}/rest/v1/reports`, {
      method: "POST",
      headers: {
        apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}`,
        "Content-Type": "application/json", Prefer: "return=representation"
      },
      body: JSON.stringify({
        category: r.category, title: r.title, area: r.area, description: r.description,
        lat: r.lat, lng: r.lng, severity: r.severity, occurred_at: r.occurred_at
      })
    });
    if (!res.ok) throw new Error(res.status);
    const [row] = await res.json();
    reports.unshift(row);
  } else {
    reports.unshift(r);
    persistLocal();
  }
}
async function rpc(name, id) {
  if (!LIVE) return;
  await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ report_id: id })
  }).catch(() => {});
}

/* ---------- Helpers ---------- */
function isActive(r) {
  const days = (CATEGORIES[r.category] || CATEGORIES.other).days;
  return Date.now() - new Date(r.occurred_at).getTime() < days * 86400e3 && r.status !== "removed";
}
function statusOf(r) {
  if (r.status === "verified") return "verified";
  if ((r.confirms || 0) >= 3) return "community";
  return "unverified";
}
function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 120) return t("justNow");
  if (s < 3600) return `${Math.floor(s / 60)} ${t("minAgo")}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${t("hourAgo")}`;
  return `${Math.floor(s / 86400)} ${t("dayAgo")}`;
}
function distanceM(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const fmtDist = (m) => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.hidden = true; }, 3600);
}

/* ---------- Map ---------- */
const map = L.map("map", { zoomControl: true }).setView([23.685, 90.3563], 7);
map.setMaxBounds([[20.3, 87.8], [26.9, 92.9]]);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
const markerLayer = L.layerGroup().addTo(map);
const hotspotLayer = L.layerGroup().addTo(map);
let userMarker = null, userCircle = null, tempPin = null;

function pinIcon(r) {
  const c = CATEGORIES[r.category] || CATEGORIES.other;
  return L.divIcon({
    className: "", iconSize: [34, 34], iconAnchor: [17, 32], popupAnchor: [0, -30],
    html: `<div class="pin-icon" style="background:${c.color}"><span>${c.icon}</span></div>`
  });
}
function popupHtml(r) {
  const c = CATEGORIES[r.category] || CATEGORIES.other;
  const st = statusOf(r);
  const done = confirmedIds.has(String(r.id));
  return `<div style="min-width:230px;max-width:300px">
    <span class="popup-cat" style="background:${c.color}">${c.icon} ${esc(c[lang])}</span>
    ${r.demo ? `<span class="status-badge">${t("demoTag")}</span>` : ""}
    <div class="popup-title">${esc(r.title)}</div>
    <div class="popup-area">📍 ${esc(r.area)} · ${timeAgo(r.occurred_at)}</div>
    <p class="popup-desc">${esc(r.description)}</p>
    <div class="popup-meta">${esc(t("sev")[r.severity] || "")} · ${t(st)} · ${r.confirms || 0} ${t("confirms")}</div>
    <div class="popup-actions">
      <button class="btn-confirm" data-action="confirm" data-id="${r.id}" ${done ? "disabled" : ""}>✓ ${done ? t("confirmedBtn") : t("confirmBtn")}</button>
      <button class="btn-flag" data-action="flag" data-id="${r.id}">⚑ ${t("flagBtn")}</button>
    </div></div>`;
}

/* ---------- Rendering ---------- */
function filtered() {
  const q = $("searchInput").value.trim().toLowerCase();
  return reports.filter((r) => {
    if (!isActive(r)) return false;
    if (activeCategory !== "all" && r.category !== activeCategory) return false;
    if (activeDays && Date.now() - new Date(r.occurred_at).getTime() > activeDays * 86400e3) return false;
    if (q && !`${r.title} ${r.area} ${r.description}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at));
}

function render() {
  const list = filtered();
  markerLayer.clearLayers();
  hotspotLayer.clearLayers();

  for (const r of list) {
    L.marker([r.lat, r.lng], { icon: pinIcon(r) })
      .bindPopup(popupHtml(r))
      .addTo(markerLayer);
  }

  // Hotspots: 3+ active reports within roughly a 2 km grid cell
  const cells = {};
  for (const r of reports.filter(isActive)) {
    const key = `${Math.round(r.lat / 0.02)}:${Math.round(r.lng / 0.02)}`;
    (cells[key] = cells[key] || []).push(r);
  }
  let hotspots = 0;
  for (const group of Object.values(cells)) {
    if (group.length < 3) continue;
    hotspots++;
    const lat = group.reduce((s, r) => s + r.lat, 0) / group.length;
    const lng = group.reduce((s, r) => s + r.lng, 0) / group.length;
    L.circle([lat, lng], { radius: 900, color: "#d92d20", weight: 1.5, fillColor: "#d92d20", fillOpacity: 0.13 })
      .addTo(hotspotLayer);
  }

  const actives = reports.filter(isActive);
  $("statTotal").textContent = actives.length;
  $("statToday").textContent = actives.filter((r) => Date.now() - new Date(r.occurred_at) < 86400e3).length;
  $("statConfirmed").textContent = actives.filter((r) => statusOf(r) !== "unverified").length;
  $("statHotspot").textContent = hotspots;

  const box = $("reportList");
  if (!list.length) {
    box.innerHTML = `<div class="empty-box">${t("empty")}</div>`;
    return;
  }
  box.innerHTML = list.map((r) => {
    const c = CATEGORIES[r.category] || CATEGORIES.other;
    const st = statusOf(r);
    const dist = userPos ? ` · ${fmtDist(distanceM(userPos, r))}` : "";
    return `<button class="report-card" data-goto="${r.id}">
      <div class="card-top">
        <span class="cat-badge" style="background:${c.color}">${c.icon} ${esc(c[lang])}</span>
        <span class="status-badge ${st === "unverified" ? "" : st}">${t(st)}</span>
        ${r.demo ? `<span class="status-badge">${t("demoTag")}</span>` : ""}
        <span class="card-time">${timeAgo(r.occurred_at)}</span>
      </div>
      <h3>${esc(r.title)}</h3>
      <div class="card-area">📍 ${esc(r.area)}${dist}</div>
      <p class="card-desc">${esc(r.description)}</p>
      <div class="card-meta"><span>✓ ${r.confirms || 0} ${t("confirms")}</span><span>${esc(t("sev")[r.severity] || "")}</span></div>
    </button>`;
  }).join("");
}

function renderChips() {
  const chips = [`<button class="chip ${activeCategory === "all" ? "active" : ""}" data-cat="all">${t("all")}</button>`]
    .concat(Object.entries(CATEGORIES).map(([key, c]) =>
      `<button class="chip ${activeCategory === key ? "active" : ""}" data-cat="${key}">${c.icon} ${esc(c[lang])}</button>`));
  $("categoryChips").innerHTML = chips.join("");
  $("formCategories").innerHTML = Object.entries(CATEGORIES).map(([key, c]) =>
    `<button type="button" class="form-cat ${selectedFormCategory === key ? "selected" : ""}" data-formcat="${key}">
       <span class="fc-icon">${c.icon}</span>${esc(c[lang])}</button>`).join("");
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $("langToggle").textContent = lang === "bn" ? "EN" : "বাংলা";
  if (!alertWatchId) $("alertStatus").textContent = t("alertOff");
  renderChips();
  render();
}

/* ---------- Report flow ---------- */
let picking = false;
function startPicking() {
  picking = true;
  $("pickHint").hidden = false;
  $("panel").classList.remove("open");
  map.getContainer().style.cursor = "crosshair";
}
function stopPicking() {
  picking = false;
  $("pickHint").hidden = true;
  map.getContainer().style.cursor = "";
}
function setPicked(lat, lng) {
  picked = { lat, lng };
  $("pickedCoords").textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  if (tempPin) tempPin.remove();
  tempPin = L.marker([lat, lng]).addTo(map);
}
function openForm() {
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  $("fWhen").value = now.toISOString().slice(0, 16);
  $("formError").hidden = true;
  $("reportModal").hidden = false;
}
map.on("click", (e) => {
  if (!picking) return;
  stopPicking();
  setPicked(e.latlng.lat, e.latlng.lng);
  openForm();
});
$("reportBtnTop").addEventListener("click", startPicking);
$("reportBtnFab").addEventListener("click", startPicking);
$("pickCancel").addEventListener("click", stopPicking);
$("modalClose").addEventListener("click", () => { $("reportModal").hidden = true; });
$("reportModal").addEventListener("click", (e) => { if (e.target === $("reportModal")) $("reportModal").hidden = true; });

function getLocation(cb) {
  if (!navigator.geolocation) return cb(null);
  navigator.geolocation.getCurrentPosition(
    (p) => cb({ lat: p.coords.latitude, lng: p.coords.longitude }),
    () => cb(null),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
$("useMyLocation").addEventListener("click", () =>
  getLocation((pos) => pos ? setPicked(pos.lat, pos.lng) : toast(t("locFail"))));
$("locateBtn").addEventListener("click", () =>
  getLocation((pos) => {
    if (!pos) return toast(t("locFail"));
    userPos = pos; showUser(pos); map.flyTo([pos.lat, pos.lng], 14); render();
  }));
$("nearBtn").addEventListener("click", () =>
  getLocation((pos) => {
    if (!pos) return toast(t("locFail"));
    userPos = pos; showUser(pos); map.flyTo([pos.lat, pos.lng], 13); render();
  }));
function showUser(pos) {
  if (userMarker) userMarker.remove();
  userMarker = L.circleMarker([pos.lat, pos.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }).addTo(map);
}

$("reportForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = (msg) => { const el = $("formError"); el.textContent = msg; el.hidden = false; };
  if (!picked) return err(t("errBounds"));
  if (picked.lat < 20.5 || picked.lat > 26.7 || picked.lng < 88 || picked.lng > 92.7) return err(t("errBounds"));
  const title = $("fTitle").value.trim(), area = $("fArea").value.trim(), desc = $("fDesc").value.trim();
  if (/(?:\+?880|0)1[3-9]\d{8}|\d{11,}/.test(title + " " + desc)) return err(t("errPhone"));
  const when = new Date($("fWhen").value);
  if (when.getTime() > Date.now() + 3600e3) return err(t("errFuture"));
  if (Date.now() - when.getTime() > 90 * 86400e3) return err(t("errOld"));

  const r = {
    id: "r" + Date.now().toString(36),
    category: selectedFormCategory, title, area, description: desc,
    lat: picked.lat, lng: picked.lng, severity: $("fSeverity").value,
    occurred_at: when.toISOString(), created_at: new Date().toISOString(),
    confirms: 0, flags: 0, status: "unverified"
  };
  try {
    await saveReport(r);
  } catch (_) { return err(t("errSave")); }
  $("reportModal").hidden = true;
  e.target.reset();
  if (tempPin) { tempPin.remove(); tempPin = null; }
  render();
  map.flyTo([r.lat, r.lng], 14);
  toast(t("published"));
});

/* ---------- Confirm / flag / list navigation ---------- */
document.addEventListener("click", async (e) => {
  const chip = e.target.closest("[data-cat]");
  if (chip) { activeCategory = chip.dataset.cat; renderChips(); render(); return; }
  const fc = e.target.closest("[data-formcat]");
  if (fc) { selectedFormCategory = fc.dataset.formcat; renderChips(); return; }
  const goto = e.target.closest("[data-goto]");
  if (goto) {
    const r = reports.find((x) => String(x.id) === goto.dataset.goto);
    if (r) {
      $("panel").classList.remove("open");
      map.flyTo([r.lat, r.lng], 15);
      setTimeout(() => {
        markerLayer.eachLayer((m) => {
          const p = m.getLatLng();
          if (Math.abs(p.lat - r.lat) < 1e-9 && Math.abs(p.lng - r.lng) < 1e-9) m.openPopup();
        });
      }, 700);
    }
    return;
  }
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const r = reports.find((x) => String(x.id) === btn.dataset.id);
  if (!r) return;
  if (btn.dataset.action === "confirm" && !confirmedIds.has(String(r.id))) {
    confirmedIds.add(String(r.id)); saveSet("safepin_confirmed", confirmedIds);
    r.confirms = (r.confirms || 0) + 1;
    persistLocal(); rpc("confirm_report", r.id);
    render(); map.closePopup();
  }
  if (btn.dataset.action === "flag" && !flaggedIds.has(String(r.id))) {
    flaggedIds.add(String(r.id)); saveSet("safepin_flagged", flaggedIds);
    r.flags = (r.flags || 0) + 1;
    if (r.flags >= 5) r.status = "removed";
    persistLocal(); rpc("flag_report", r.id);
    render(); map.closePopup(); toast(t("flagged"));
  }
});
$("searchInput").addEventListener("input", render);
$("timeChips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-days]");
  if (!chip) return;
  activeDays = Number(chip.dataset.days);
  document.querySelectorAll("#timeChips .chip").forEach((c) => c.classList.toggle("active", c === chip));
  render();
});
$("langToggle").addEventListener("click", () => {
  lang = lang === "bn" ? "en" : "bn";
  localStorage.setItem("safepin_lang", lang);
  applyLang();
});
$("panelToggle").addEventListener("click", () => $("panel").classList.toggle("open"));

/* ---------- Area Alert mode (geofence while the site is open) ---------- */
let alertWatchId = null;
const alertedIds = new Set();

function checkDanger(pos) {
  const radius = Number($("alertRadius").value);
  const actives = reports.filter(isActive)
    .map((r) => ({ r, d: distanceM(pos, r) }))
    .sort((a, b) => a.d - b.d);
  const nearest = actives[0];
  const banner = $("dangerBanner");

  if (nearest) {
    $("alertStatus").textContent =
      `${t("alertNearest")}: ${nearest.r.area} · ${fmtDist(nearest.d)} ${t("away")}`;
  } else {
    $("alertStatus").textContent = t("alertSafe");
  }

  for (const { r, d } of actives) {
    if (d <= radius && !alertedIds.has(String(r.id))) {
      alertedIds.add(String(r.id));
      const c = CATEGORIES[r.category] || CATEGORIES.other;
      const msg = `${c.icon} ${r.title} · ${r.area} · ${fmtDist(d)}`;
      banner.textContent = `🚨 ${t("dangerNear")}: ${msg}`;
      banner.hidden = false;
      if (navigator.vibrate) navigator.vibrate([300, 120, 300, 120, 500]);
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("SafePin BD 🚨", { body: `${t("dangerNear")}: ${msg}`, icon: "favicon.svg" });
      }
    }
    if (d > radius * 1.6) alertedIds.delete(String(r.id));
  }
  if (!nearest || nearest.d > radius) banner.hidden = true;
}

$("alertToggle").addEventListener("click", async () => {
  const btn = $("alertToggle");
  if (alertWatchId !== null) {
    navigator.geolocation.clearWatch(alertWatchId);
    alertWatchId = null;
    btn.classList.remove("on"); btn.setAttribute("aria-pressed", "false");
    $("dangerBanner").hidden = true;
    if (userCircle) { userCircle.remove(); userCircle = null; }
    $("alertStatus").textContent = t("alertOff");
    return;
  }
  if (!navigator.geolocation) { $("alertStatus").textContent = t("alertDenied"); return; }
  if ("Notification" in window && Notification.permission === "default") {
    try { await Notification.requestPermission(); } catch (_) {}
  }
  alertWatchId = navigator.geolocation.watchPosition(
    (p) => {
      userPos = { lat: p.coords.latitude, lng: p.coords.longitude };
      showUser(userPos);
      if (userCircle) userCircle.remove();
      userCircle = L.circle([userPos.lat, userPos.lng], {
        radius: Number($("alertRadius").value), color: "#2563eb", weight: 1.5, fillOpacity: 0.06
      }).addTo(map);
      checkDanger(userPos);
    },
    () => {
      $("alertStatus").textContent = t("alertDenied");
      btn.classList.remove("on"); btn.setAttribute("aria-pressed", "false");
      if (alertWatchId !== null) navigator.geolocation.clearWatch(alertWatchId);
      alertWatchId = null;
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
  );
  btn.classList.add("on"); btn.setAttribute("aria-pressed", "true");
  $("alertStatus").textContent = t("alertOn");
  getLocation((pos) => { if (pos) map.flyTo([pos.lat, pos.lng], 14); });
});
$("alertRadius").addEventListener("change", () => { alertedIds.clear(); if (userPos && alertWatchId !== null) checkDanger(userPos); });

/* ---------- Boot ---------- */
(async () => {
  $("demoBanner").hidden = LIVE;
  await loadReports();
  applyLang();
})();
