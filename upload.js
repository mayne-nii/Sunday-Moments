import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getDatabase, ref, push, get } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDvXxFnd6twMWi4fObpIGZzBBq-GsicIU4",
  authDomain: "sunday-moments.firebaseapp.com",
  projectId: "sunday-moments",
  storageBucket: "sunday-moments.firebasestorage.app",
  messagingSenderId: "1063249243624",
  appId: "1:1063249243624:web:dd4bbe2336b5404cbbc85d",
  measurementId: "G-2QGN1WKSKN"
};

const CLOUDINARY_CLOUD_NAME = "dqyq9kdku";
const CLOUDINARY_UPLOAD_PRESET = "sunday moment";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app, "https://sunday-moments-default-rtdb.europe-west1.firebasedatabase.app");
window._db = db;

const loginBtn = document.querySelector("#login-btn");
const accessDenied = document.querySelector("#access-denied");
const uploadForm = document.querySelector("#upload-form");

// Fetch the media team list from Firebase instead of hardcoding it.
// To add a new member: go to Firebase Console → Realtime Database
// and add their Gmail under mediaTeam/ as a new entry.
async function checkMediaTeamAccess(userEmail) {
  try {
    const snapshot = await get(ref(db, "mediaTeam"));
    if (!snapshot.exists()) return false;
    const emails = Object.values(snapshot.val());
    return emails.includes(userEmail);
  } catch (err) {
    console.error("Could not fetch media team list:", err);
    return false;
  }
}

onAuthStateChanged(auth, async function(user) {
  if (user) {
    if (user.photoURL) {
      loginBtn.innerHTML = `<img src="${user.photoURL}" alt="${user.displayName}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">`;
    } else {
      loginBtn.innerHTML = `<div style="width:32px; height:32px; border-radius:50%; background:#c9a84c;"></div>`;
    }

    const isMediaTeam = await checkMediaTeamAccess(user.email);
    if (isMediaTeam) {
      uploadForm.style.display = "block";
    } else {
      accessDenied.style.display = "block";
    }
  } else {
    accessDenied.style.display = "block";
  }
});

let selectedFiles = [];

document.querySelector("#photo-files").addEventListener("change", function(e) {
  selectedFiles = Array.from(e.target.files);
  showPreviews();
});

function showPreviews() {
  const previewSection = document.querySelector("#preview-section");
  const previewGrid = document.querySelector("#preview-grid");
  const previewCount = document.querySelector("#preview-count");

  previewGrid.innerHTML = "";
  previewCount.textContent = `${selectedFiles.length} photo${selectedFiles.length !== 1 ? "s" : ""} selected`;

  selectedFiles.forEach(function(file) {
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = document.createElement("img");
      img.src = ev.target.result;
      previewGrid.appendChild(img);
    };
    reader.readAsDataURL(file);
  });

  previewSection.style.display = "block";
}

document.querySelector("#clear-btn").addEventListener("click", function() {
  selectedFiles = [];
  document.querySelector("#preview-section").style.display = "none";
  document.querySelector("#photo-files").value = "";
});

document.querySelector("#upload-btn").addEventListener("click", async function() {
  const date = document.querySelector("#service-date").value;
  const title = document.querySelector("#service-title").value;

  if (!date) { alert("Please select a service date before uploading!"); return; }
  if (!title) { alert("Please add a title or notes before uploading!"); return; }
  if (selectedFiles.length === 0) { alert("Please select photos to upload!"); return; }

  document.querySelector("#preview-section").style.display = "none";
  document.querySelector("#upload-progress").style.display = "block";

  let uploaded = 0;
  const total = selectedFiles.length;

  for (const file of selectedFiles) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "sunday-moments");
    formData.append("context", `date=${date}|title=${title}`);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await response.json();
      console.log("Uploaded:", data.secure_url);

      await push(ref(db, "photos"), {
        url: data.secure_url,
        title: title,
        date: date,
        photographer: document.querySelector("#photographer-name").value || "Sunday Moments Media",
        uploadedAt: new Date().toISOString()
      });
      console.log("Saved to Firebase:", data.secure_url);

    } catch (err) {
      console.log("Upload error:", err);
    }

    uploaded++;
    const percent = Math.round((uploaded / total) * 100);
    document.querySelector("#progress-fill").style.width = percent + "%";
    document.querySelector("#progress-text").textContent = `Uploading ${uploaded} of ${total}...`;
    document.querySelector("#progress-percent").textContent = percent + "%";
  }

  document.querySelector("#upload-progress").style.display = "none";
  document.querySelector("#upload-success").style.display = "block";
  document.querySelector("#success-count").textContent = `${total} file${total !== 1 ? "s" : ""} uploaded successfully`;

  // Store upload info for notification
  const uploadDate = document.querySelector("#service-date").value;
  const uploadTitle = document.querySelector("#service-title").value;
  document.querySelector("#notify-btn").dataset.date = uploadDate;
  document.querySelector("#notify-btn").dataset.title = uploadTitle;
  document.querySelector("#notify-btn").dataset.count = total;
});

document.querySelector("#notify-btn").addEventListener("click", async function() {
  const btn = this;
  const date = btn.dataset.date;
  const title = btn.dataset.title;
  const count = btn.dataset.count;

  if (!('serviceWorker' in navigator)) {
    alert('Notifications not supported on this device.');
    return;
  }

  btn.innerHTML = '<i class="ph ph-circle-notch"></i> Sending...';
  btn.disabled = true;

  try {
    const swReg = await navigator.serviceWorker.ready;
    swReg.active.postMessage({
      type: 'NOTIFY_MEMBERS',
      title: 'Sunday Moments 📸',
      body: `${count} new file${count > 1 ? 's' : ''} from ${title} (${date}) are now in the gallery!`
    });

    btn.innerHTML = '<i class="ph-fill ph-check-circle"></i> Members Notified!';
    btn.style.background = '#22c55e';

  } catch (err) {
    console.log('Notify error:', err);
    btn.innerHTML = '<i class="ph ph-warning"></i> Failed — try again';
    btn.style.background = '#e60023';
    btn.disabled = false;
  }
});

document.querySelector("#upload-more-btn").addEventListener("click", function() {
  selectedFiles = [];
  document.querySelector("#upload-success").style.display = "none";
  document.querySelector("#upload-progress").style.display = "none";
  document.querySelector("#preview-section").style.display = "none";
  document.querySelector("#photo-files").value = "";
  document.querySelector("#service-date").value = "";
  document.querySelector("#service-title").value = "";
  document.querySelector("#photographer-name").value = "";
});
