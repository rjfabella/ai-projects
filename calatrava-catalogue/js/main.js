/* ════════════════════════════════════════
   ExploreCalatrava — main.js
   Catalogue content lives in /data/*.json
   Site config (logo, carousel, FB, videos)
   lives in /data/config.json
════════════════════════════════════════ */

const mapsUrl = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`;
const esc     = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ── STATE ── */
let currentTab    = 'destinations';
let currentFilter = 'all';
let appData       = {};
let _fbCache      = null;
let FB_PAGE       = '';
let FB_TOKEN      = '';
const FB_VER      = 'v19.0';

/* ── FILTER CONFIG ──
   Keep category values in sync with the
   "category" field in each *.json file. */
const filterConfig = {
  destinations: [
    { value: 'all',    label: '🌍 All' },
    { value: 'beach',  label: '🏖️ Beaches' },
    { value: 'falls',  label: '💧 Waterfalls' },
    { value: 'cave',   label: '⛰️ Caves' },
  ],
  business: [
    { value: 'all',          label: '🌍 All' },
    { value: 'stay',         label: '🛏️ Stay' },
    { value: 'eat',          label: '🍽️ Eat' },
    { value: 'connectivity', label: '📡 Internet' },
    { value: 'wellness',     label: '💪 Wellness' },
    { value: 'essentials',   label: '💊 Essentials' },
  ],
  services: [
    { value: 'all',       label: '🌍 All' },
    { value: 'emergency', label: '🚨 Emergency' },
    { value: 'security',  label: '🛡️ Security' },
    { value: 'admin',     label: '🏛️ Admin' },
    { value: 'judicial',  label: '⚖️ Judicial' },
    { value: 'registry',  label: '📜 Registry' },
  ],
  updates: [],
};

/* ── CARD BUILDERS ── */
function destinationCard(d, i) {
  const feeBadge  = d.fee ? `<div class="card-fee">${esc(d.fee)}</div>` : '';
  const coordsRow = d.coords
    ? `<div class="meta-row"><span class="meta-icon">📍</span><a href="${mapsUrl(d.coords[0], d.coords[1])}" target="_blank" rel="noopener">${d.coords[0]}, ${d.coords[1]}</a></div>`
    : `<div class="meta-row"><span class="meta-icon">📍</span>${esc(d.location)}</div>`;
  const mapBtn = d.coords
    ? `<a class="card-btn" href="${mapsUrl(d.coords[0], d.coords[1])}" target="_blank" rel="noopener">View Map →</a>`
    : `<span class="card-btn disabled">Map TBD</span>`;
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-img" style="background:${d.gradient};">
        ${feeBadge}${d.emoji}
        <div class="img-overlay"></div>
      </div>
      <div class="card-body">
        <span class="card-category" style="color:${d.tagColor};background:${d.tagBg};">${d.tag}</span>
        <h3>${esc(d.name)}</h3>
        <p class="card-desc">${esc(d.desc)}</p>
        <div class="card-meta">
          ${coordsRow}
          <div class="meta-row"><span class="meta-icon">🚐</span>${esc(d.access)}</div>
        </div>
        <div class="card-footer">
          <div class="card-rating">📌 ${esc(d.location.split(',')[0])}</div>
          ${mapBtn}
        </div>
      </div>
    </div>`;
}

function serviceCard(s, i) {
  const phoneRow    = s.phone
    ? `<div class="meta-row"><span class="meta-icon">📞</span><a href="tel:${s.phone.replace(/\s/g,'')}">${esc(s.phone)}</a>${s.phoneAlt ? ` · <a href="tel:${s.phoneAlt.replace(/\s/g,'')}">${esc(s.phoneAlt)}</a>` : ''}</div>`
    : '';
  const locationRow = s.location ? `<div class="meta-row"><span class="meta-icon">📍</span>${esc(s.location)}</div>` : '';
  const socialRow   = s.social   ? `<div class="meta-row"><span class="meta-icon">🔗</span>${esc(s.social)}</div>`   : '';
  const actionBtn   = s.phone
    ? `<a class="card-btn" href="tel:${s.phone.replace(/\s/g,'')}">📞 Call</a>`
    : s.coords
      ? `<a class="card-btn" href="${mapsUrl(s.coords[0], s.coords[1])}" target="_blank" rel="noopener">View Map →</a>`
      : `<span class="card-btn disabled">Info Only</span>`;
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-img" style="background:${s.gradient};">
        ${s.emoji}<div class="img-overlay"></div>
      </div>
      <div class="card-body">
        <span class="card-category" style="color:${s.tagColor};background:${s.tagBg};">${s.tag}</span>
        <h3>${esc(s.name)}</h3>
        <p class="card-desc">${esc(s.desc)}</p>
        <div class="card-meta">${phoneRow}${locationRow}${socialRow}</div>
        <div class="card-footer">
          <div class="card-rating">${s.phone ? '☎️ Direct' : '🏢 In person'}</div>
          ${actionBtn}
        </div>
      </div>
    </div>`;
}

function businessCard(b, i) {
  const notesRow  = b.notes ? `<div class="meta-row"><span class="meta-icon">📝</span>${esc(b.notes)}</div>` : '';
  const actionBtn = b.coords
    ? `<a class="card-btn" href="${mapsUrl(b.coords[0], b.coords[1])}" target="_blank" rel="noopener">Directions →</a>`
    : `<span class="card-btn disabled">Verify Locally</span>`;
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-img" style="background:${b.gradient};">
        ${b.emoji}<div class="img-overlay"></div>
      </div>
      <div class="card-body">
        <span class="card-category" style="color:${b.tagColor};background:${b.tagBg};">${b.tag}</span>
        <h3>${esc(b.name)}</h3>
        <p class="card-desc">${esc(b.desc)}</p>
        <div class="card-meta">
          <div class="meta-row"><span class="meta-icon">📍</span>${esc(b.location)}</div>
          ${notesRow}
        </div>
        <div class="card-footer">
          <div class="card-rating">${b.coords ? '📍 Mapped' : '🔍 Verify'}</div>
          ${actionBtn}
        </div>
      </div>
    </div>`;
}

function fbPostCard(p, i) {
  const date  = new Date(p.created_time).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const lines = (p.message || '').split('\n').filter(Boolean);
  const title = esc((lines[0] || 'Photo Update').slice(0, 72));
  const desc  = esc((p.message || '').slice(0, 180)) + ((p.message || '').length > 180 ? '…' : '');
  return `
    <div class="card" style="animation-delay:${i * 0.06}s">
      <div class="card-img" style="background:#1877F2;padding:0;">
        <img src="${p.full_picture}" alt="${title}" style="width:100%;height:100%;object-fit:cover;display:block;" loading="lazy">
        <div class="img-overlay"></div>
      </div>
      <div class="card-body">
        <span class="card-category" style="color:#1877F2;background:rgba(24,119,242,0.1);">📘 FB Update</span>
        <h3>${title}</h3>
        <p class="card-desc">${desc || 'No caption.'}</p>
        <div class="card-meta">
          <div class="meta-row"><span class="meta-icon">📅</span>${date}</div>
          <div class="meta-row"><span class="meta-icon">📘</span>Calatrava Tourism Council</div>
        </div>
        <div class="card-footer">
          <div class="card-rating">📌 Official Page</div>
          <a class="card-btn" href="${p.permalink_url}" target="_blank" rel="noopener">View Post →</a>
        </div>
      </div>
    </div>`;
}

/* ── FACEBOOK ── */
async function loadFBPosts() {
  if (_fbCache) return _fbCache;
  if (!FB_TOKEN) { _fbCache = { error: 'no-token' }; return _fbCache; }
  const fields = 'id,message,full_picture,created_time,permalink_url';
  const url    = `https://graph.facebook.com/${FB_VER}/${FB_PAGE}/posts?fields=${fields}&limit=12&access_token=${FB_TOKEN}`;
  try {
    const res  = await fetch(url);
    const json = await res.json();
    if (json.error) throw new Error(json.error.message);
    _fbCache = { data: (json.data || []).filter(p => p.full_picture) };
  } catch (e) {
    _fbCache = { error: e.message };
  }
  return _fbCache;
}

/* ── RENDER FILTERS ── */
function renderFilters() {
  const el     = document.getElementById('filters');
  const config = filterConfig[currentTab] || [];
  if (!config.length) { el.innerHTML = ''; return; }
  el.innerHTML = config.map(f =>
    `<button class="filter-btn ${f.value === currentFilter ? 'active' : ''}" data-filter="${f.value}">${f.label}</button>`
  ).join('');
  el.querySelectorAll('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      renderFilters();
      renderCards();
    })
  );
}

/* ── RENDER CARDS ── */
async function renderCards() {
  const grid = document.getElementById('cardsGrid');

  if (currentTab === 'updates') {
    grid.innerHTML = `<div class="no-results"><div class="nr-icon">⏳</div><p>Loading posts…</p></div>`;
    const result = await loadFBPosts();
    if (result.error === 'no-token') {
      grid.innerHTML = `
        <div class="no-results">
          <div class="nr-icon">🔑</div>
          <p>Paste your Facebook <strong>Page Access Token</strong> into <code style="background:var(--light);padding:2px 6px;border-radius:6px;">data/config.json</code> → <code style="background:var(--light);padding:2px 6px;border-radius:6px;">fbToken</code> to display live posts.</p>
        </div>`;
      return;
    }
    if (result.error) {
      grid.innerHTML = `<div class="no-results"><div class="nr-icon">⚠️</div><p>Facebook API error: ${esc(result.error)}</p></div>`;
      return;
    }
    if (!result.data.length) {
      grid.innerHTML = `<div class="no-results"><div class="nr-icon">📭</div><p>No photo posts found on this page yet.</p></div>`;
      return;
    }
    grid.innerHTML = result.data.map((p, i) => fbPostCard(p, i)).join('');
    return;
  }

  const dataMap = {
    destinations: appData.destinations,
    business:     appData.businesses,
    services:     appData.services,
  };
  const data     = dataMap[currentTab] || [];
  const filtered = currentFilter === 'all' ? data : data.filter(item => item.category === currentFilter);

  if (!filtered.length) {
    grid.innerHTML = `<div class="no-results"><div class="nr-icon">🔍</div><p>No items found in this category yet.</p></div>`;
    return;
  }
  const builder = { destinations: destinationCard, services: serviceCard, business: businessCard }[currentTab];
  grid.innerHTML = filtered.map((item, i) => builder(item, i)).join('');
}

/* ── RENDER ITINERARIES ── */
function renderItineraries(itineraries) {
  const grid      = document.getElementById('itinGrid');
  const gradients = [
    'linear-gradient(135deg,#FF6B35,#FF6FAE)',
    'linear-gradient(135deg,#0A3D62,#11D3A6)',
  ];
  grid.innerHTML = itineraries.map((it, idx) => `
    <article class="itin-card">
      <div class="itin-banner" style="background:${gradients[idx % gradients.length]}">
        <div class="itin-banner-emoji">${it.emoji}</div>
        <h3>${esc(it.title)}</h3>
        <div class="itin-theme">${esc(it.theme)}</div>
      </div>
      <div class="itin-body">
        <p class="itin-focus">${esc(it.focus)}</p>
        <ol class="itin-days">
          ${it.days.map(d => `
            <li class="itin-day">
              <div class="itin-day-num">${d.day}</div>
              <div class="itin-day-text"><strong>${esc(d.title)}</strong> ${esc(d.text)}</div>
            </li>`).join('')}
        </ol>
        <div class="itin-note">${it.note}</div>
      </div>
    </article>`).join('');
}

/* ── RENDER VIDEOS ── */
function renderVideos(videos) {
  const section = document.getElementById('videoSection');
  if (!videos || !videos.length) { section.style.display = 'none'; return; }
  const v = videos[0];
  section.innerHTML = `
    <div class="section-header">
      <div class="section-tag">${v.tag}</div>
      <h2>${esc(v.title)}</h2>
      <p>${esc(v.description)}</p>
    </div>
    <div class="video-wrap">
      <iframe src="${v.embedSrc}" scrolling="no" frameborder="0" allowfullscreen
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>
    </div>`;
}

/* ── CAROUSEL ── */
function initCarousel(images) {
  const container = document.getElementById('heroCarousel');
  const overlay   = container.querySelector('.hero-carousel-overlay');
  images.forEach((src, i) => {
    const img = document.createElement('img');
    img.src   = src;
    img.alt   = '';
    if (i === 0) img.classList.add('active');
    container.insertBefore(img, overlay);
  });
  if (images.length < 2) return;
  let idx          = 0;
  const slides     = container.querySelectorAll('img');
  setInterval(() => {
    slides[idx].classList.remove('active');
    idx = (idx + 1) % slides.length;
    slides[idx].classList.add('active');
  }, 4500);
}

/* ── MOBILE MENU ── */
function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}

function closeMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

/* ── TAB SWITCHING ── */
document.querySelectorAll('.tab-btn').forEach(btn =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab    = btn.dataset.tab;
    currentFilter = 'all';
    renderFilters();
    renderCards();
  })
);

/* ── INIT ── */
(async function init() {
  try {
    const [config, destinations, businesses, services, itineraries] = await Promise.all([
      fetch('./data/config.json').then(r => r.json()),
      fetch('./data/destinations.json').then(r => r.json()),
      fetch('./data/businesses.json').then(r => r.json()),
      fetch('./data/services.json').then(r => r.json()),
      fetch('./data/itineraries.json').then(r => r.json()),
    ]);

    FB_PAGE  = config.fbPage  || '';
    FB_TOKEN = config.fbToken || '';

    if (config.logo) {
      const img = document.getElementById('logoImg');
      if (img) img.src = config.logo;
    }
    if (config.tagline) {
      const el = document.getElementById('heroTagline');
      if (el) el.textContent = config.tagline;
    }

    appData = { destinations, businesses, services };

    initCarousel(config.carouselImages || []);
    renderItineraries(itineraries);
    renderVideos(config.videos || []);
    renderFilters();
    renderCards();

  } catch (e) {
    console.error('ExploreCalatrava: failed to load data —', e);
  }
})();
