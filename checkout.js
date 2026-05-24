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

const prices = {
  sizes:  { '4x6': 15.00, '8x10': 18.50, '11x14': 22.00, '18x25': 25.50 },
  frames: { '4x6': 10.00, '8x10': 13.50, '11x14': 17.00, '18x25': 20.50 }
};

function getOrderFromURL() {
  const params = new URLSearchParams(window.location.search);
  let order = {
    photo: params.get('photo'),
    size:  params.get('size')  || '4x6',
    style: params.get('style') || 'wooden',
    color: params.get('color') || 'white'
  };

  if (!order.photo) {
    const stored = localStorage.getItem('printOrder');
    if (stored) return JSON.parse(stored);
  }
  return order;
}

function formatStyle(s) {
  return ({ wooden:'Wooden', plastic:'Plastic', metallic:'Metallic' })[s] || s;
}

function formatColor(c) {
  return ({ white:'White', black:'Black' })[c] || c;
}

function calculateDelivery() {
  const d = new Date();
  d.setDate(d.getDate() + 4);
  return d.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' });
}

function updateOrderSummary(order) {
  const img = document.getElementById('summary-img');
  if (img) img.src = order.photo ? decodeURIComponent(order.photo) : 'https://via.placeholder.com/400x300';

  const sSize  = document.getElementById('summary-size');
  const sStyle = document.getElementById('summary-style');
  const sColor = document.getElementById('summary-color');
  const sPrint = document.getElementById('summary-print-price');
  const sFrame = document.getElementById('summary-frame-price');
  const sTotal = document.getElementById('summary-total');
  const sDate  = document.getElementById('delivery-date');
  const payAmt = document.getElementById('pay-amount');

  const printPrice = prices.sizes[order.size] || 15.00;
  const framePrice = prices.frames[order.size] || 10.00;
  const total = printPrice + framePrice;

  if (sSize)  sSize.textContent  = order.size;
  if (sStyle) sStyle.textContent = formatStyle(order.style);
  if (sColor) sColor.textContent = formatColor(order.color);
  if (sPrint) sPrint.textContent = `GH₵${printPrice.toFixed(2)}`;
  if (sFrame) sFrame.textContent = `+GH₵${framePrice.toFixed(2)}`;
  if (sTotal) sTotal.textContent = `GH₵${total.toFixed(2)}`;
  if (sDate)  sDate.textContent  = calculateDelivery();
  if (payAmt) payAmt.textContent = `GH₵${total.toFixed(2)}`;
}

function generateOrderId() {
  return Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
}

function validateForm() {
  const name    = (document.getElementById('fullname')   || {}).value?.trim();
  const email   = (document.getElementById('email')      || {}).value?.trim();
  const phone   = (document.getElementById('phone')      || {}).value?.trim();
  const address = (document.getElementById('address')    || {}).value?.trim();
  const network = (document.getElementById('card-name')  || {}).value?.trim();
  const momo    = (document.getElementById('card-number')|| {}).value?.trim();

  if (!name)    { alert('Please enter your full name');    return false; }
  if (!email || !email.includes('@')) { alert('Please enter a valid email'); return false; }
  if (!phone)   { alert('Please enter your phone number'); return false; }
  if (!address) { alert('Please enter your address');      return false; }
  if (!network) { alert('Please enter your network (MTN, Vodafone, etc.)'); return false; }
  if (!momo || momo.replace(/\s/g,'').length < 10) { alert('Please enter a valid MoMo number'); return false; }
  return true;
}

function showConfirmation(orderId) {
  const modal = document.getElementById('confirmation-modal');
  const num   = document.getElementById('order-number');
  if (modal) modal.style.display = 'flex';
  if (num)   num.textContent = orderId;
}

function setupPlaceOrder(order) {
  const btn = document.getElementById('place-order-btn');
  if (!btn) return;

  btn.addEventListener('click', function() {
    if (!validateForm()) return;

    const orderId  = generateOrderId();
    const name     = document.getElementById('fullname')?.value?.trim();
    const email    = document.getElementById('email')?.value?.trim();
    const phone    = document.getElementById('phone')?.value?.trim();
    const address  = document.getElementById('address')?.value?.trim();
    const network  = document.getElementById('card-name')?.value?.trim();
    const momo     = document.getElementById('card-number')?.value?.trim();
    const total    = document.getElementById('summary-total')?.textContent || '';

    // Save order to localStorage
    localStorage.setItem('lastOrder', JSON.stringify({
      ...order, orderId,
      date: new Date().toISOString(),
      customerName: name,
      email: email
    }));
    localStorage.removeItem('printOrder');

    // Build the pre-filled WhatsApp message
    const message =
      `🛍️ *New Order — Sunday Moments*\n\n` +
      `*Order ID:* #${orderId}\n` +
      `*Name:* ${name}\n` +
      `*Email:* ${email}\n` +
      `*Phone:* ${phone}\n` +
      `*Address:* ${address}\n\n` +
      `*Print Size:* ${order.size}\n` +
      `*Frame Style:* ${formatStyle(order.style)}\n` +
      `*Frame Colour:* ${formatColor(order.color)}\n\n` +
      `*Payment:* ${network} MoMo — ${momo}\n` +
      `*Total:* ${total}\n\n` +
      `*Photo to print:*\n${order.photo ? decodeURIComponent(order.photo) : "Not attached — check with customer"}\n\n` +
      `Please confirm payment and arrange delivery. Thank you!`;

    const waUrl = `https://wa.me/233595487520?text=${encodeURIComponent(message)}`;

    // Show the WhatsApp send popup
    showWhatsAppPrompt(waUrl, orderId);
  });
}

function showWhatsAppPrompt(waUrl, orderId) {
  // Remove any existing prompt
  const existing = document.getElementById('wa-prompt-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'wa-prompt-overlay';
  overlay.style.cssText = `
    position:fixed; inset:0;
    background:rgba(0,0,0,0.65);
    z-index:9999;
    display:flex; align-items:center; justify-content:center;
    padding:16px;
  `;

  overlay.innerHTML = `
    <div style="
      background:#fff; border-radius:24px;
      padding:36px 28px; max-width:340px; width:100%;
      text-align:center; font-family:'Nunito',sans-serif;
      box-shadow:0 8px 40px rgba(0,0,0,0.2);
    ">
      <div style="font-size:52px; margin-bottom:12px;">📦</div>
      <h3 style="font-size:20px; font-weight:800; color:#0f1c2e; margin-bottom:8px;">
        One last step
      </h3>
      <p style="font-size:14px; color:#767676; margin-bottom:28px; line-height:1.6;">
        Send us a WhatsApp message to complete your order.
        Your order details are already filled in — just press <strong>Send</strong>.
      </p>

      <a id="wa-send-btn" href="${waUrl}" target="_blank" style="
        display:flex; align-items:center; justify-content:center; gap:10px;
        background:#25D366; color:#fff;
        padding:15px 24px; border-radius:100px;
        text-decoration:none; font-weight:800; font-size:15px;
        margin-bottom:12px; transition:opacity 0.2s;
      ">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.112 1.525 5.834L.057 23.215a.75.75 0 0 0 .92.92l5.381-1.468A11.951 11.951 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.716 9.716 0 0 1-4.965-1.364l-.356-.212-3.695 1.007 1.007-3.695-.212-.356A9.716 9.716 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
        </svg>
        Send Order on WhatsApp
      </a>

      <p style="font-size:11px; color:#b0b0b0;">
        WhatsApp will open with your order details ready to send
      </p>
    </div>
  `;

  document.body.appendChild(overlay);

  // When they tap the WhatsApp button, close the popup and show confirmation
  document.getElementById('wa-send-btn').addEventListener('click', function() {
    setTimeout(function() {
      overlay.remove();
      showConfirmation(orderId);
    }, 1000); // small delay so WhatsApp has time to open first
  });
}

function setupSpeakToAgent(order) {
  const btn = document.getElementById('speak-agent-btn');
  if (!btn) return;

  btn.addEventListener('click', function() {
    const total = document.getElementById('summary-total')?.textContent || '';
    const message = `Hello, I'd like to confirm my order:\n- Size: ${order.size}\n- Frame: ${formatStyle(order.style)} (${formatColor(order.color)})\n- Total: ${total}`;

    // Create popup
    const popup = document.createElement('div');
    popup.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      width: 100%; height: 100%;
      background: rgba(0,0,0,0.6);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    popup.innerHTML = `
      <div style="background:#fff; border-radius:20px; padding:32px; max-width:320px; width:90%; text-align:center;">
        <h3 style="font-size:20px; font-weight:700; margin-bottom:8px;">Contact an Agent</h3>
        <p style="color:#767676; font-size:14px; margin-bottom:24px;">Choose how you'd like to reach us</p>
        
        <a href="tel:+233595487520" style="
          display:flex; align-items:center; justify-content:center; gap:10px;
          background:#e60023; color:#fff;
          padding:14px 24px; border-radius:25px;
          text-decoration:none; font-weight:700;
          margin-bottom:12px; font-family:'Nunito',sans-serif;
        ">
          <i class="ph ph-phone"></i> Call Us
        </a>

        <a href="https://wa.me/233595487520?text=${encodeURIComponent(message)}" target="_blank" style="
          display:flex; align-items:center; justify-content:center; gap:10px;
          background:#25D366; color:#fff;
          padding:14px 24px; border-radius:25px;
          text-decoration:none; font-weight:700;
          margin-bottom:24px; font-family:'Nunito',sans-serif;
        ">
          <i class="ph ph-whatsapp-logo"></i> WhatsApp
        </a>

        <button onclick="this.closest('div').parentElement.remove()" style="
          background:none; border:1px solid #efefef;
          color:#767676; padding:10px 24px;
          border-radius:25px; cursor:pointer;
          font-family:'Nunito',sans-serif; font-weight:600;
        ">Cancel</button>
      </div>
    `;

    document.body.appendChild(popup);
    popup.addEventListener('click', function(e) {
      if (e.target === popup) popup.remove();
    });
  });
}

function setupCloseModal() {
  const closeBtn = document.getElementById('close-confirmation');
  const modal    = document.getElementById('confirmation-modal');
  if (closeBtn) closeBtn.addEventListener('click', function() { if (modal) modal.style.display = 'none'; });
  window.addEventListener('click', function(e) { if (e.target === modal) modal.style.display = 'none'; });
}

function setupBackButton(order) {
  const btn = document.getElementById('back-to-print');
  if (!btn) return;

  btn.addEventListener('click', function(e) {
    e.preventDefault();
    if (order.photo) {
      window.location.href = `print.html?photo=${encodeURIComponent(order.photo)}&size=${order.size}&style=${order.style}&color=${order.color}`;
    } else {
      window.location.href = 'print.html';
    }
  });
}

function setupAuth() {
  const loginBtn = document.querySelector('#login-btn');
  if (!loginBtn) return;

  onAuthStateChanged(auth, function(user) {
    if (user) {
      if (user.photoURL) {
        loginBtn.innerHTML = `<img src="${user.photoURL}" alt="${user.displayName}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;">`;
      } else {
        loginBtn.innerHTML = `<div style="width:32px;height:32px;border-radius:50%;background:#e60023;"></div>`;
      }
      const emailInput = document.getElementById('email');
      if (emailInput && user.email && !emailInput.value) emailInput.value = user.email;
    } else {
      loginBtn.textContent = 'Login';
      loginBtn.style.color = '#111111';
    }
  });
}

window.addEventListener('DOMContentLoaded', function() {
  const order = getOrderFromURL();
  updateOrderSummary(order);
  setupPlaceOrder(order);
  setupSpeakToAgent(order);
  setupCloseModal();
  setupBackButton(order);
  setupAuth();
});
