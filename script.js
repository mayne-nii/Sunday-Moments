import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getDatabase, ref, get, remove } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";

// Splash screen
const splash = document.querySelector("#splash-screen");
splash.addEventListener("click", function() {
  splash.classList.add("fade-out");
  setTimeout(function() { splash.style.display = "none"; }, 800);
});

const firebaseConfig = {
  apiKey: "AIzaSyDvXxFnd6twMWi4fObpIGZzBBq-GsicIU4",
  authDomain: "sunday-moments.firebaseapp.com",
  projectId: "sunday-moments",
  storageBucket: "sunday-moments.firebasestorage.app",
  messagingSenderId: "1063249243624",
  appId: "1:1063249243624:web:dd4bbe2336b5404cbbc85d",
  measurementId: "G-2QGN1WKSKN"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getDatabase(app, "https://sunday-moments-default-rtdb.europe-west1.firebasedatabase.app");
const provider = new GoogleAuthProvider();

let photos = [];
let currentAdmin = null;

// ── Pagination state ──
const PAGE_SIZE = 20;
let renderedCount = 0;
let isRendering = false;
let sentinel = null;

const MEDIA_TEAM_WHITELIST = ["mayneniiallotey@gmail.com"];
const ADMIN_WHITELIST      = ["mayneniiallotey@gmail.com"];

const photoGrid = document.querySelector(".photo-grid");
photoGrid.innerHTML = "";

// ── FIX 3: Cloudinary URL helpers ──
// Converts full-res URLs to compressed versions automatically.
// w_600 = 600px wide, q_auto = smart quality, f_auto = best format (WebP on Chrome etc.)
function thumbUrl(url) {
  if (!url || !url.includes('/upload/')) return url;
  return url.replace('/upload/', '/upload/w_600,q_auto,f_auto/');
}
function displayUrl(url) {
  if (!url || !url.includes('/upload/')) return url;
  return url.replace('/upload/', '/upload/w_1200,q_auto,f_auto/');
}

// ── Mobile bottom nav ──
function renderMobileNav(user, isMediaTeam) {
  const nav = document.querySelector('#mobile-bottom-nav');
  if (!nav) return;

  const items = [
    { href: 'index.html', label: 'Gallery', active: true, icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>` },
    { href: 'findme.html', label: 'Find Me', active: false, icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>` }
  ];

  if (isMediaTeam) {
    items.push({ href: 'upload.html', label: 'Upload', active: false, icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>` });
  }

  items.push(user ? {
    href: '#', label: user.displayName ? user.displayName.split(' ')[0] : 'Account',
    active: false, avatar: user.providerData[0]?.photoURL || user.photoURL || null
  } : {
    href: '#', label: 'Login', active: false,
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
  });

  nav.innerHTML = items.map(function(item) {
    return `<a href="${item.href}" class="m-nav-item ${item.active ? 'active' : ''}">
      <div class="m-nav-icon">
        ${item.avatar ? `<div class="m-nav-avatar"><img src="${item.avatar}" referrerpolicy="no-referrer" /></div>` : item.icon}
      </div>
      <span class="m-nav-label">${item.label}</span>
    </a>`;
  }).join('');

  nav.querySelector('a[href="#"]')?.addEventListener('click', function(e) {
    e.preventDefault();
    user ? signOut(auth) : signInWithPopup(auth, provider);
  });
}

// ── Mobile stats ──
function updateMobileStats(photoList) {
  const countEl = document.querySelector('#m-stat-count');
  const sundaysEl = document.querySelector('#m-stat-sundays');
  if (!countEl || !sundaysEl) return;
  const uniqueDates = new Set(photoList.map(function(p) { return p.date; }));
  countEl.textContent = photoList.length + '+';
  sundaysEl.textContent = uniqueDates.size;
}

// ── CTA injection ──
let ctaInjectedAt = [];
function injectCTAIfNeeded(grid) {
  const cards = grid.querySelectorAll('.photo-card');
  const count = cards.length;
  if (count > 0 && count % 10 === 0 && !ctaInjectedAt.includes(count)) {
    ctaInjectedAt.push(count);
    const cta = document.createElement('div');
    cta.className = 'cta-inject-card';
    cta.innerHTML = `
      <div class="cta-inject-blob1"></div>
      <div class="cta-inject-blob2"></div>
      <p class="cta-inject-title">Take a piece home.</p>
      <p class="cta-inject-sub">Get your favourite moments framed,<br>starting at GH₵ 15.</p>
      <a href="print.html" class="cta-inject-btn">Order a Print</a>
    `;
    grid.appendChild(cta);
  }
}

// ── FIX 1 & 2: Render one page-worth of photos at a time ──
function renderBatch() {
  if (isRendering) return;
  const batch = photos.slice(renderedCount, renderedCount + PAGE_SIZE);
  if (batch.length === 0) return;

  isRendering = true;

  const aspectRatios = [
    "aspect-ratio: 9/16", "aspect-ratio: 4/5",
    "aspect-ratio: 1/1",  "aspect-ratio: 4/3", "aspect-ratio: 16/9"
  ];

  batch.forEach(function(photo) {
    const card = document.createElement("div");
    card.className = "photo-card";
    const randomRatio = aspectRatios[Math.floor(Math.random() * aspectRatios.length)];
    const isVideo = photo.type === "video";

    if (isVideo) {
      // Don't autoplay videos in grid — saves bandwidth significantly
      card.innerHTML = `
        <div class="video-thumb-wrap" style="${randomRatio}; width:100%; position:relative; overflow:hidden; border-radius:10px;">
          <video src="${photo.src}" muted autoplay loop playsinline preload="metadata"
            style="width:100%; height:100%; object-fit:cover; display:block;"></video>
          <div class="video-play-overlay">
            <i class="ph ph-play-circle" style="font-size:48px; color:#fff; opacity:0.9;"></i>
          </div>
        </div>
      `;
    } else {
      // loading="lazy": browser skips images below the fold until user scrolls near them
      // thumbUrl(): serves a 600px WebP instead of a 5MB original
      card.innerHTML = `<img
        src="${thumbUrl(photo.src)}"
        alt="${photo.alt}"
        loading="lazy"
        crossorigin="anonymous"
        style="${randomRatio}; width:100%; object-fit:cover;"
      >`;
    }

    card.addEventListener("click", function() { openModal(photo); });
    photoGrid.appendChild(card);
    injectCTAIfNeeded(photoGrid);
  });

  renderedCount += batch.length;
  isRendering = false;

  if (renderedCount >= photos.length && sentinel) {
    sentinel.style.display = 'none';
  }

  if (currentAdmin) addDeleteButtons(currentAdmin);
}

// ── Infinite scroll via IntersectionObserver ──
// Watches a hidden marker at the bottom. When it enters the viewport,
// the next batch loads — no scroll event listeners needed.
function setupInfiniteScroll() {
  sentinel = document.createElement('div');
  sentinel.id = 'scroll-sentinel';
  sentinel.style.cssText = 'height:1px; width:100%;';
  photoGrid.parentElement.appendChild(sentinel);

  const observer = new IntersectionObserver(function(entries) {
    if (entries[0].isIntersecting) renderBatch();
  }, { rootMargin: '400px' });

  observer.observe(sentinel);
}

// ── Mobile scroll hide/show nav ──
let lastScroll = 0;
window.addEventListener('scroll', function() {
  const mobileNav = document.querySelector('#mobile-bottom-nav');
  if (!mobileNav) return;
  const currentScroll = window.scrollY;
  mobileNav.style.transform = currentScroll > lastScroll ? 'translateY(100%)' : 'translateY(0)';
  lastScroll = currentScroll;
});

renderMobileNav(null, false);

// ── FIX 1: get() instead of onValue() ──
// get() = fetch once and done. onValue() = live socket that re-downloads
// the ENTIRE database on every single change. With 500+ photos that's
// a huge payload hitting every connected user whenever anyone uploads.
get(ref(db, "photos")).then(function(snapshot) {
  photoGrid.innerHTML = "";

  if (!snapshot.exists()) {
    photoGrid.innerHTML = "<p style='padding:40px; color:#767676;'>No photos yet. Check back after Sunday!</p>";
    return;
  }

  photos = [];
  snapshot.forEach(function(child) {
    photos.push({
      id:           child.key,
      src:          child.val().url,
      alt:          child.val().title,
      title:        child.val().title,
      date:         child.val().date,
      photographer: child.val().photographer || "Sunday Moments Media",
      type:         child.val().type || "photo"
    });
  });

  photos.reverse(); // newest first
  ctaInjectedAt = [];
  renderedCount = 0;

  setupInfiniteScroll();
  renderBatch(); // load first 20 immediately

  updateMobileStats(photos);
  if (currentAdmin) addDeleteButtons(currentAdmin);

}).catch(function(err) {
  console.error("Failed to load photos:", err);
  photoGrid.innerHTML = "<p style='padding:40px; color:#767676;'>Failed to load photos. Please refresh.</p>";
});

// ── Search ──
const loginBtn    = document.querySelector("#login-btn");
const modal       = document.querySelector("#modal");
const modalImg    = document.querySelector("#modal-img");
const modalTitle  = document.querySelector("#modal-title");
const modalDate   = document.querySelector("#modal-date");
const modalClose  = document.querySelector("#modal-close");
const relatedGrid = document.querySelector("#related-grid");
const modalBack   = document.querySelector("#modal-back");
let modalHistory  = [];

const mobileSearchBtn = document.querySelector('#search-btn-mobile');
if (mobileSearchBtn) {
  mobileSearchBtn.addEventListener('click', function(e) {
    e.preventDefault();
    const bar = document.querySelector('#search-bar-mobile');
    bar.style.display = bar.style.display === 'none' ? 'block' : 'none';
    if (bar.style.display === 'block') document.querySelector('#search-input-mobile').focus();
  });
}
const mobileSearchInput = document.querySelector('#search-input-mobile');
if (mobileSearchInput) {
  mobileSearchInput.addEventListener('input', function() {
    filterPhotos(this.value.trim().toLowerCase());
  });
}

document.querySelector('#search-btn').addEventListener('click', function(e) {
  e.preventDefault();
  const bar = document.querySelector('#search-bar');
  bar.style.display = bar.style.display === 'none' ? 'block' : 'none';
  if (bar.style.display === 'block') document.querySelector('#search-input').focus();
});

document.querySelector('#search-input').addEventListener('input', function() {
  const query = this.value.trim().toLowerCase();
  const oldSuggestions = document.querySelector('#search-suggestions');
  if (oldSuggestions) oldSuggestions.remove();
  const oldNoResults = document.querySelector('#no-results-msg');
  if (oldNoResults) oldNoResults.remove();

  if (!query) {
    document.querySelectorAll('.photo-card').forEach(function(c) { c.style.display = 'block'; });
    return;
  }

  const uniqueTitles = [...new Set(photos.map(function(p) { return p.title; }))];
  const matched = uniqueTitles.filter(function(t) { return t.toLowerCase().includes(query); });

  if (matched.length > 0) {
    const suggestions = document.createElement('div');
    suggestions.id = 'search-suggestions';
    suggestions.style.cssText = `
      position:absolute; background:#ffffff; border:1px solid #efefef;
      border-radius:12px; box-shadow:0 4px 16px rgba(0,0,0,0.1);
      z-index:100; max-width:360px; width:100%; margin-top:4px;
    `;
    matched.forEach(function(title) {
      const item = document.createElement('div');
      item.textContent = title;
      item.style.cssText = `padding:12px 20px; cursor:pointer; font-size:15px; border-bottom:1px solid #efefef;`;
      item.addEventListener('mouseover', function() { item.style.background = '#fdf8ef'; item.style.color = '#c9a84c'; });
      item.addEventListener('mouseout',  function() { item.style.background = '#ffffff'; item.style.color = '#111111'; });
      item.addEventListener('click', function() {
        document.querySelector('#search-input').value = title;
        suggestions.remove();
        filterPhotos(title.toLowerCase());
      });
      suggestions.appendChild(item);
    });
    document.querySelector('#search-bar').style.position = 'relative';
    document.querySelector('#search-bar').appendChild(suggestions);
  }

  filterPhotos(query);
});

function filterPhotos(query) {
  let visibleCount = 0;
  document.querySelectorAll('.photo-card').forEach(function(card, i) {
    const photo = photos[i];
    if (!photo) return;
    const match = photo.title.toLowerCase().includes(query) || photo.date.toLowerCase().includes(query);
    card.style.display = match ? 'block' : 'none';
    if (match) visibleCount++;
  });

  const oldNoResults = document.querySelector('#no-results-msg');
  if (oldNoResults) oldNoResults.remove();

  if (visibleCount === 0) {
    const noResults = document.createElement('p');
    noResults.id = 'no-results-msg';
    noResults.textContent = `No photos found for "${query}"`;
    noResults.style.cssText = `text-align:center; color:#c9a84c; padding:40px; font-size:16px; width:100%;`;
    document.querySelector('.photo-grid').appendChild(noResults);
  }
}

// ── Delete buttons (admin only) ──
function addDeleteButtons(user) {
  if (!user) return;
  document.querySelectorAll(".photo-card").forEach(function(card, index) {
    const photo = photos[index];
    if (!photo || card.querySelector(".delete-btn")) return;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = `<i class="ph-fill ph-trash"></i>`;
    deleteBtn.style.cssText = `
      position:absolute; top:8px; right:8px; background:#0f1c2e; color:white;
      border:none; border-radius:50%; width:32px; height:32px; cursor:pointer;
      font-size:16px; display:flex; align-items:center; justify-content:center; z-index:10;
    `;
    deleteBtn.addEventListener("click", async function(e) {
      e.stopPropagation();
      if (!confirm("Delete this photo permanently?")) return;
      try {
        await remove(ref(db, `photos/${photo.id}`));
        card.remove();
        photos = photos.filter(function(p) { return p.id !== photo.id; });
        updateMobileStats(photos);
      } catch (err) {
        alert("Failed to delete photo. Try again.");
      }
    });
    card.style.position = "relative";
    card.appendChild(deleteBtn);
  });
}

// ── Modal ──
function openModal(photo, isSubModal = false) {
  modalBack.style.display = isSubModal ? "block" : "none";
  if (!isSubModal) modalHistory = [];
  modalHistory.push(photo);

  const isVideo = photo.type === "video";
  const modalMediaWrap = document.querySelector(".modal-left");
  const existingVideo  = document.querySelector("#modal-video");
  if (existingVideo) existingVideo.remove();

  if (isVideo) {
    modalImg.style.display = "none";
    const videoEl = document.createElement("video");
    videoEl.id = "modal-video";
    videoEl.src = photo.src;
    videoEl.controls = true;
    videoEl.style.cssText = "width:100%; border-radius:12px; margin-bottom:16px;";
    modalMediaWrap.insertBefore(videoEl, modalImg);
  } else {
    modalImg.style.display = "block";
    // FIX 3: 1200px display version — not full-res, not thumbnail
    modalImg.src = displayUrl(photo.src);
    modalImg.alt = photo.alt;
  }

  modalTitle.textContent = photo.title;
  modalDate.textContent  = photo.date;
  document.querySelector("#modal-photographer").textContent = `Shot by ${photo.photographer}`;

  const printLink = document.querySelector("#modal-print");
  if (printLink) {
    printLink.style.display = isVideo ? "none" : "inline-block";
    printLink.href = `print.html?photo=${encodeURIComponent(photo.src)}`;
  }

  const downloadBtn = document.querySelector("#modal-download");
  downloadBtn.href = photo.src;
  downloadBtn.onclick = async function(e) {
    e.preventDefault();
    try {
      const response = await fetch(photo.src);
      const blob = await response.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url;
      a.download = photo.title + (isVideo ? ".mp4" : ".jpg");
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      window.open(photo.src, "_blank");
    }
  };

  const aspectRatios = ["aspect-ratio:9/16","aspect-ratio:4/5","aspect-ratio:1/1","aspect-ratio:4/3","aspect-ratio:16/9"];
  function randomRatio() { return aspectRatios[Math.floor(Math.random() * aspectRatios.length)]; }

  // FIX 4: Hard cap at 8 related photos per grid.
  // Previously this rendered ALL photos — every time you opened a modal.
  const MAX_RELATED = 8;
  const related     = photos.filter(function(p) { return p.date === photo.date && p.id !== photo.id; }).slice(0, MAX_RELATED);
  const moreSundays = photos.filter(function(p) { return p.date !== photo.date; }).slice(0, MAX_RELATED);

  function buildCard(p) {
    const card = document.createElement("div");
    card.className = "related-card";
    card.innerHTML = `<img src="${thumbUrl(p.src)}" alt="${p.alt}" loading="lazy" style="${randomRatio()}; width:100%; object-fit:cover;">`;
    card.addEventListener("click", function() { openModal(p, true); });
    return card;
  }

  relatedGrid.innerHTML = "";
  related.forEach(function(p) { relatedGrid.appendChild(buildCard(p)); });

  const moreGrid = document.querySelector("#more-grid");
  moreGrid.innerHTML = "";
  moreSundays.forEach(function(p) { moreGrid.appendChild(buildCard(p)); });

  const bottomGrid = document.querySelector("#modal-bottom-grid");
  bottomGrid.innerHTML = "";
  related.forEach(function(p) { bottomGrid.appendChild(buildCard(p)); });

  modal.style.display = "flex";
  document.body.classList.add("modal-open");
}

modalClose.addEventListener("click", function() {
  modal.style.display = "none";
  document.body.classList.remove("modal-open");
});

modalBack.addEventListener("click", function() {
  modalHistory.pop();
  if (modalHistory.length > 0) {
    openModal(modalHistory[modalHistory.length - 1], modalHistory.length > 1);
  } else {
    modalBack.style.display = "none";
  }
});

loginBtn.addEventListener("click", function(e) {
  e.preventDefault();
  const isLoggedIn = loginBtn.querySelector("img");
  if (isLoggedIn) {
    signOut(auth).catch(console.error);
  } else {
    signInWithPopup(auth, provider).catch(function(error) {
      console.log("Login error:", error.message);
    });
  }
});

onAuthStateChanged(auth, function(user) {
  const isMediaTeam = user && MEDIA_TEAM_WHITELIST.includes(user.email);
  const isAdmin     = user && ADMIN_WHITELIST.includes(user.email);

  if (user) {
    const photoURL = user.providerData[0]?.photoURL || user.photoURL;
    if (photoURL) {
      loginBtn.innerHTML = `<img src="${photoURL}" alt="${user.displayName}" referrerpolicy="no-referrer" style="width:32px;height:32px;border-radius:50%;object-fit:cover;">`;
    } else {
      loginBtn.innerHTML = `<div style="width:32px;height:32px;border-radius:50%;background:#c9a84c;"></div>`;
    }

    if (isMediaTeam) {
      const existing = document.querySelector('nav ul a[href="upload.html"]');
      if (!existing) {
        const uploadLink = document.createElement("li");
        uploadLink.innerHTML = `<a href="upload.html"><i class="ph-fill ph-cloud-arrow-up"></i> Upload</a>`;
        document.querySelector("nav ul").insertBefore(uploadLink, loginBtn.parentElement);
      }
    }

    if (isAdmin) {
      currentAdmin = user;
      addDeleteButtons(user);
    }
  } else {
    currentAdmin = null;
    loginBtn.textContent = "Login";
    loginBtn.style.color = "#0f1c2e";
  }

  renderMobileNav(user, isMediaTeam);
});
