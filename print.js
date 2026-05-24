import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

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
const auth = getAuth(app);

const pricing = {
  sizes: {
    '4x6':   15.00,
    '8x10':  18.50,
    '11x14': 22.00,
    '18x25': 25.50
  },
  frames: {
    '4x6':   10.00,
    '8x10':  13.50,
    '11x14': 17.00,
    '18x25': 20.50
  }
};

let currentPhoto = null;
let currentSize = '4x6';
let currentStyle = 'wooden';
let currentColor = 'white';

const slideshowData = [
  { size: '4x6', style: 'wooden', title: '4x6 • Wooden Frame', desc: 'Classic wooden frame perfect for small spaces or desks' },
  { size: '4x6', style: 'plastic', title: '4x6 • White Plastic', desc: 'Modern clean look, lightweight and durable' },
  { size: '5x7', style: 'wooden', title: '5x7 • Black Wooden', desc: 'Elegant dark frame for a sophisticated touch' },
  { size: '5x7', style: 'metallic', title: '5x7 • Silver Metallic', desc: 'Shiny metallic finish adds a premium feel' },
  { size: '8x10', style: 'wooden', title: '8x10 • White Wooden', desc: 'Perfect for living rooms or office walls' },
  { size: '8x10', style: 'plastic', title: '8x10 • Black Plastic', desc: 'Sleek modern design for contemporary spaces' },
  { size: '11x14', style: 'metallic', title: '11x14 • Gold Metallic', desc: 'Statement piece for your home gallery' }
];

function getPhotoFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const photoUrl = urlParams.get('photo');

  if (photoUrl) {
    currentPhoto = decodeURIComponent(photoUrl);
  } else {
    currentPhoto = 'https://via.placeholder.com/800x600?text=Select+a+Photo';
  }

  const previewImg = document.getElementById('preview-image');
  const placeholder = document.getElementById('no-photo-placeholder');
  if (previewImg) {
  previewImg.src = currentPhoto;
  previewImg.style.display = 'block';
  }
  if (photoUrl && placeholder) {
  placeholder.style.display = 'none';
  }

  const photoTitle = document.getElementById('photo-title');
  if (photoTitle) {
    photoTitle.textContent = photoUrl ? 'Your cherished moment' : 'No photo selected';
  }
}

function initSlideshow() {
  const track = document.getElementById('slideshow-track');
  if (!track) return;

  let currentSlide = 0;

  slideshowData.forEach(function(slide) {
    const slideDiv = document.createElement('div');
    slideDiv.className = 'slide';
    slideDiv.style.cssText = 'min-width:100%; height:300px; background:linear-gradient(135deg,#1a1a2e,#e60023); display:flex; align-items:center; justify-content:center; flex-direction:column; color:#fff; text-align:center; padding:40px;';
    slideDiv.innerHTML = `
      <h3 style="font-size:28px; font-weight:700; margin-bottom:8px;">${slide.title}</h3>
      <p style="font-size:16px; opacity:0.8;">${slide.desc}</p>
    `;
    track.appendChild(slideDiv);
  });

  function updateSlideshow() {
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    const caption = document.getElementById('slideshow-caption');
    if (caption) {
      caption.querySelector('h3').textContent = slideshowData[currentSlide].title;
      caption.querySelector('p').textContent = slideshowData[currentSlide].desc;
    }
  }

  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');

  if (prevBtn) prevBtn.addEventListener('click', function() {
    currentSlide = (currentSlide - 1 + slideshowData.length) % slideshowData.length;
    updateSlideshow();
  });

  if (nextBtn) nextBtn.addEventListener('click', function() {
    currentSlide = (currentSlide + 1) % slideshowData.length;
    updateSlideshow();
  });

  updateSlideshow();
}

function updateFramePreview() {
  const frameBg = document.getElementById('frame-bg');
  const previewImg = document.getElementById('preview-image');
  const placeholder = document.getElementById('no-photo-placeholder');

  const frameImages = {
    '4x6':   'images/4x6.png',
    '18x25':   'images/18x25.jpg',
    '8x10':  'images/8x10.png',
    '11x14': 'images/11x14.png',
    '18x25': 'images/18x25.jpg'
  };

  const framePositions = {
    '4x6':   { top: '29.3%', left: '36.2%', width: '27.6%', height: '40.4%' },
    '5x7':   { top: '29.3%', left: '36.2%', width: '27.6%', height: '40.4%' },
    '8x10':  { top: '29.2%', left: '34.1%', width: '32.1%', height: '40.7%' },
    '11x14': { top: '29.2%', left: '34.1%', width: '32.1%', height: '40.8%' },
    '18x25': { top: '9.0%',  left: '25.7%', width: '50.4%', height: '76.1%' }
  };

  const pos = framePositions[currentSize];
  frameBg.src = frameImages[currentSize] || 'images/4x6.png';

  [previewImg, placeholder].forEach(function(el) {
    el.style.top = pos.top;
    el.style.left = pos.left;
    el.style.width = pos.width;
    el.style.height = pos.height;
  });

  if (currentPhoto) {
    previewImg.src = currentPhoto;
    previewImg.style.display = 'block';
    placeholder.style.display = 'none';
  }
  const styleWidths = { slim: '3px', classic: '8px', bold: '16px' };
  const colorValues = { white: '#ffffff', black: '#1a1a1a' };
  previewImg.style.outline = `${styleWidths[currentStyle]} solid ${colorValues[currentColor]}`;
  previewImg.style.outlineOffset = `-${styleWidths[currentStyle]}`;
}

function updatePrices() {
  const basePrice = pricing.sizes[currentSize] || 15.00;
  const framePrice = pricing.frames[currentSize] || 10.00;
  const total = basePrice + framePrice;

  document.getElementById('base-price').textContent = `GH₵${basePrice.toFixed(2)}`;
  document.getElementById('frame-price').textContent = `+GH₵${framePrice.toFixed(2)}`;
  document.getElementById('total-price').textContent = `GH₵${total.toFixed(2)}`;
}

function setupSizeButtons() {
  document.querySelectorAll('.size-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.size-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentSize = btn.dataset.size;
      updateFramePreview();
      updatePrices();
    });
  });
}

function setupStyleButtons() {
  document.querySelectorAll('.style-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.style-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentStyle = btn.dataset.style;
      updateFramePreview();
      updatePrices();
    });
  });
}

function setupColorButtons() {
  document.querySelectorAll('.color-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.color-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentColor = btn.dataset.color;
      updateFramePreview();
    });
  });
}

function setupCheckout() {
  const checkoutBtn = document.getElementById('checkout-btn');
  if (!checkoutBtn) return;

  checkoutBtn.addEventListener('click', function() {
    const total = pricing.sizes[currentSize] + pricing.frames[currentStyle];
    localStorage.setItem('printOrder', JSON.stringify({
      photo: currentPhoto,
      size: currentSize,
      style: currentStyle,
      color: currentColor,
      totalPrice: total
    }));
    window.location.href = `checkout.html?photo=${encodeURIComponent(currentPhoto)}&size=${currentSize}&style=${currentStyle}&color=${currentColor}`;
  });
}

function setupAuth() {
  const loginBtn = document.querySelector('#login-btn');
  if (!loginBtn) return;

  onAuthStateChanged(auth, function(user) {
    if (user) {
      if (user.photoURL) {
        loginBtn.innerHTML = `<img src="${user.photoURL}" alt="${user.displayName}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">`;
      } else {
        loginBtn.innerHTML = `<div style="width:32px; height:32px; border-radius:50%; background:#e60023;"></div>`;
      }
    } else {
      loginBtn.textContent = 'Login';
      loginBtn.style.color = '#111111';
    }
  });
}

function setActiveDefaults() {
  const defaultSize = document.querySelector('.size-btn[data-size="4x6"]');
  const defaultStyle = document.querySelector('.style-btn[data-style="wooden"]');
  const defaultColor = document.querySelector('.color-btn[data-color="white"]');

  if (defaultSize) defaultSize.classList.add('active');
  if (defaultStyle) defaultStyle.classList.add('active');
  if (defaultColor) defaultColor.classList.add('active');
}

window.addEventListener('DOMContentLoaded', function() {
  getPhotoFromURL();
  initSlideshow();
  setupSizeButtons();
  setupStyleButtons();
  setupColorButtons();
  setupCheckout();
  setupAuth();
  setActiveDefaults();
  updateFramePreview();
  updatePrices();
});
