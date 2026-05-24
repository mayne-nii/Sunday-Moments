import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDvXxFnd6twMWi4fObpIGZzBBq-GsicIU4",
  authDomain: "sunday-moments.firebaseapp.com",
  projectId: "sunday-moments",
  storageBucket: "sunday-moments.firebasestorage.app",
  messagingSenderId: "1063249243624",
  appId: "1:1063249243624:web:dd4bbe2336b5404cbbc85d",
  measurementId: "G-2QGN1WKSKN"
};

let modelsLoaded = false;

async function loadModels() {
  try {
    await faceapi.nets.ssdMobilenetv1.loadFromUri('./models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('./models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('./models');
    modelsLoaded = true;
    console.log("Face recognition models loaded!");
  } catch (err) {
    console.warn("Face recognition models failed to load:", err);
    modelsLoaded = false;
  }
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const db = getDatabase(app, "https://sunday-moments-default-rtdb.europe-west1.firebasedatabase.app");
const verifyBtn = document.querySelector("#verify-btn");
const loginBtn = document.querySelector("#login-btn");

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

let lastScroll = 0;
const backBtn = document.querySelector('.findmeback-btn');

window.addEventListener('scroll', function() {
  const currentScroll = window.scrollY;
  if (currentScroll < lastScroll) {
    // scrolling up — show
    backBtn.style.display = 'block';
  } else {
    // scrolling down — hide
    backBtn.style.display = 'none';
  }
  lastScroll = currentScroll;
});

// loadModels() is now called on DOMContentLoaded

const allQuestions = [
  { question: "According to 2 Corinthians 5:17, what happens when someone becomes a new creation?", options: ["They receive a new physical body", "All things pass away and all things become new", "They are given a new name", "They are free from all temptation"], correct: 1, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "How does one become born again according to Romans 10:9?", options: ["By going to church regularly", "By doing good works", "By believing in the heart and confessing with the mouth that Jesus rose from the dead", "By being baptized in water"], correct: 2, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "What are the TWO assurances of salvation?", options: ["Good works and water baptism", "The Word of God and the witness of the Holy Spirit", "Church attendance and prayer", "Tithing and fasting"], correct: 1, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "What is the difference between remission and forgiveness of sin?", options: ["Remission is for Christians; forgiveness is for unbelievers", "They mean the same thing", "Remission is for unbelievers; forgiveness is for Christians", "Remission is greater than forgiveness"], correct: 2, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "Man is described as a three-part being. Which is correct?", options: ["Body, mind, and emotions", "Spirit, soul, and body", "Heart, soul, and flesh", "Mind, body, and will"], correct: 1, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "What are the three rights of a new creation in Christ?", options: ["Right to pray, right to preach, right to heal", "Right to live, right to rule, right to choose", "Right to wealth, right to health, right to peace", "Right to speak, right to lead, right to rest"], correct: 1, video: "https://youtu.be/Bc81wNLEt9E?si=LT4yM_HcSDu_or4_" },
  { question: "Who is the Holy Spirit?", options: ["An angel sent by God", "A force or energy from God", "God Himself — the third person of the Trinity", "A prophet from the Old Testament"], correct: 2, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "The term 'Allos Parakletos' means:", options: ["The Spirit of power", "Another comforter of the same kind", "The Spirit of wisdom", "The Lord of the harvest"], correct: 1, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "Which of the following is NOT one of the seven synonyms of the Holy Spirit discussed in class?", options: ["Comforter", "Counselor", "Creator", "Standby"], correct: 2, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "What are the TWO ways to receive the Holy Spirit?", options: ["Fasting and prayer", "Laying on of hands and confession", "Baptism and tithing", "Reading the Bible and attending church"], correct: 1, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "Which of the following is NOT a reason for speaking in tongues?", options: ["To build faith", "To edify yourself", "To earn salvation", "To glorify God"], correct: 2, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "The gifts of the Holy Spirit are categorized into three groups. Which option correctly lists all three?", options: ["Power gifts, vocal gifts, wisdom gifts", "Power gifts, utterance gifts, revelation gifts", "Healing gifts, prophecy gifts, teaching gifts", "Faith gifts, miracle gifts, knowledge gifts"], correct: 1, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "Which of the following is a ministry gift from Ephesians 4:11?", options: ["Speaking in tongues", "Working of miracles", "Evangelist", "Discerning of spirits"], correct: 2, video: "https://youtu.be/_2OplhComXk?si=LFsF4DZiAgIrYQsh" },
  { question: "What is a doctrine?", options: ["A Sunday church service", "A recognizable principle, belief, teaching or instruction adhered to by a group", "A type of prayer", "A form of baptism"], correct: 1, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "Which of the following is a characteristic of man-made doctrines?", options: ["They are founded in the Word of God", "They are totally based on the five senses and not on faith", "They were taught by the apostles", "They promote liberty in the new creation"], correct: 1, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "What are the six foundational doctrines of Christ listed in Hebrews 6:1-2?", options: ["Prayer, fasting, giving, worship, evangelism, baptism", "Repentance, faith, baptism, laying on of hands, resurrection of the dead, eternal judgment", "Salvation, holiness, sanctification, deliverance, healing, prosperity", "Love, joy, peace, patience, kindness, goodness"], correct: 1, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "What does baptism by immersion symbolize?", options: ["Washing away physical dirt", "Joining a denomination", "Death, burial, and resurrection with Christ", "Receiving the Holy Spirit"], correct: 2, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "What is sanctification?", options: ["The act of speaking in tongues", "Separation from the world for a special use unto God", "The gift of healing", "Water baptism"], correct: 1, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "According to class 3, what does deliverance mean for the new creation?", options: ["Freedom from poverty only", "The ability to perform miracles", "Being delivered from the control and dominion of darkness", "Physical healing from sickness"], correct: 2, video: "https://youtu.be/nz8nAtPWCwY?si=runTCkdU_TSLSX_w" },
  { question: "What is the difference between soul saving and soul winning?", options: ["They are the same thing", "Soul saving is leading someone to Christ; soul winning is ensuring that person is now also actively doing the same", "Soul winning is only for pastors", "Soul saving is more important than soul winning"], correct: 1, video: "https://youtu.be/l9sfm61SQmc?si=g7svx0Xrhw7ZJbab" },
  { question: "According to 2 Corinthians 5:18, what ministry has been given to every believer?", options: ["The ministry of healing", "The ministry of reconciliation", "The ministry of prophecy", "The ministry of teaching"], correct: 1, video: "https://youtu.be/l9sfm61SQmc?si=g7svx0Xrhw7ZJbab" },
  { question: "What is Step 1 of the seven steps to perfecting soul winning?", options: ["Explain the gospel", "Lead them to salvation", "Be filled with the Holy Spirit", "Bring them to church"], correct: 2, video: "https://youtu.be/l9sfm61SQmc?si=g7svx0Xrhw7ZJbab" },
  { question: "What is the gospel summarized as?", options: ["The ten commandments", "Christ's substitutionary vicarious death for our sins and His resurrection", "The story of creation", "The miracles Jesus performed"], correct: 1, video: "https://youtu.be/l9sfm61SQmc?si=g7svx0Xrhw7ZJbab" },
  { question: "After leading someone to Christ, what should you NOT do?", options: ["Bring them to church", "Pray with them", "Abandon them and tell them to find any church", "Introduce them to the church mentorship program"], correct: 2, video: "https://youtu.be/l9sfm61SQmc?si=g7svx0Xrhw7ZJbab" },
  { question: "What is the motto/vision of the cell ministry?", options: ["Pray, worship, serve", "Win, build, send", "Teach, preach, heal", "Love, give, grow"], correct: 1, video: "https://youtu.be/4T7d4mUJU64?si=hQdwkJBaN4HUpE-p" },
  { question: "How many members can a cell have before it splits?", options: ["10", "50", "25", "15"], correct: 2, video: "https://youtu.be/4T7d4mUJU64?si=hQdwkJBaN4HUpE-p" },
  { question: "How often does a cell meeting take place?", options: ["Once a month", "Every day", "Once a week", "Every two weeks"], correct: 2, video: "https://youtu.be/4T7d4mUJU64?si=hQdwkJBaN4HUpE-p" },
  { question: "Which week of the month is dedicated to outreach in the cell?", options: ["Week 1", "Week 2", "Week 3", "The final week"], correct: 3, video: "https://youtu.be/4T7d4mUJU64?si=hQdwkJBaN4HUpE-p" },
  { question: "What qualifies someone to be a Bible Studies Class Teacher in a cell?", options: ["Being a pastor's child", "Having brought at least five people to the cell who have stayed", "Attending church for one year", "Completing the foundation school only"], correct: 1, video: "https://youtu.be/4T7d4mUJU64?si=hQdwkJBaN4HUpE-p" },
  { question: "What does the Greek word 'Ecclesia' mean?", options: ["The house of God", "The gathering of the called-out ones", "The body of believers", "The place of worship"], correct: 1, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" },
  { question: "What is the difference between the universal church and the local church?", options: ["The universal church is only in heaven", "The universal church is all Christians together; the local church refers to individual denominations", "The local church is more important than the universal church", "They are the same thing"], correct: 1, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" },
  { question: "Which of the following is NOT listed as a purpose of the church?", options: ["To glorify God", "To witness to the world", "To generate income", "To build believers"], correct: 2, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" },
  { question: "What is the vision of Believers Love World?", options: ["To build the biggest church in the world", "To take the divine presence of God to the nations and demonstrate the character of the Spirit", "To train pastors and apostles only", "To run schools and hospitals"], correct: 1, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" },
  { question: "Which statement of faith affirms that healing is provided for believers?", options: ["We believe in tithing", "We believe the redemptive work of Christ on the cross provided divine healing for the body", "We believe in fasting for healing", "We believe healing is only for apostles"], correct: 1, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" },
  { question: "According to the ministry's statement of faith, how many persons does God exist in?", options: ["One", "Two", "Three", "Seven"], correct: 2, video: "https://youtu.be/OULI_AJX1qQ?si=lDfAFzaiVLtOSp9m" }
];

let quizQuestions = [];
let currentQuestion = 0;
let score = 0;
let userAnswers = [];

function shuffleAndPick(arr, n) {
  const shuffled = [...arr].sort(function() { return Math.random() - 0.5; });
  return shuffled.slice(0, n);
}

function unlockFaceSearch() {
  document.querySelector("#quiz-modal").style.display = "none";
  document.querySelector("#findme-hero").style.display = "none";
  document.querySelector("#face-search").style.display = "block";

  document.querySelector("#photo-upload").addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(ev) {
        document.querySelector("#preview-img").src = ev.target.result;
        document.querySelector("#upload-preview").style.display = "block";
        document.querySelector(".face-option-divider").style.display = "none";
        document.querySelector("#start-camera-btn").closest(".face-option-card").style.display = "none";
      };
      reader.readAsDataURL(file);
    }
  });

  document.querySelector("#start-camera-btn").addEventListener("click", function() {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(function(stream) {
        const video = document.querySelector("#camera-feed");
        video.srcObject = stream;
        document.querySelector("#camera-container").style.display = "block";
        document.querySelector(".face-option-divider").style.display = "none";
        document.querySelector("#upload-card").style.display = "none";
      })
      .catch(function(err) {
        alert("Could not access camera: " + err.message);
      });
  });

  document.querySelector("#search-upload-btn").addEventListener("click", async function() {
    const img = document.querySelector("#preview-img");
    await searchByFace(img);
  });

  document.querySelector("#capture-btn").addEventListener("click", async function() {
    const video = document.querySelector("#camera-feed");
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    await searchByFace(canvas);
  });
}

function startQuiz() {
  quizQuestions = shuffleAndPick(allQuestions, 3);
  currentQuestion = 0;
  score = 0;
  userAnswers = [];
  document.querySelector("#quiz-fail").style.display = "none";
  document.querySelector(".quiz-header").style.display = "block";
  document.querySelector(".quiz-body").style.display = "block";
  document.querySelector(".quiz-footer").style.display = "block";
  loadQuestion();
}

function loadQuestion() {
  const q = quizQuestions[currentQuestion];
  document.querySelector("#quiz-progress").textContent = `Question ${currentQuestion + 1} of 3`;
  document.querySelector("#quiz-question").textContent = q.question;

  const optionBtns = document.querySelectorAll(".option-btn");
  optionBtns.forEach(function(btn, i) {
    btn.textContent = q.options[i];
    btn.classList.remove("selected");
    btn.onclick = function() {
      optionBtns.forEach(function(b) { b.classList.remove("selected"); });
      btn.classList.add("selected");
      document.querySelector("#quiz-next").disabled = false;
    };
  });

  document.querySelector("#quiz-next").disabled = true;
}

function getYoutubeThumbnail(url) {
  const match = url.match(/(?:youtu\.be\/|v=)([^?&]+)/);
  return match ? `https://img.youtube.com/vi/${match[1]}/0.jpg` : "";
}

function showResults() {
  document.querySelector(".quiz-header").style.display = "none";
  document.querySelector(".quiz-body").style.display = "none";
  document.querySelector(".quiz-footer").style.display = "none";

  const failDiv = document.querySelector("#quiz-fail");
  failDiv.style.display = "block";

  const summaryHTML = userAnswers.map(function(a, i) {
    if (a.correct) {
      return `
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:16px; margin-bottom:12px; text-align:left;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
            <i class="ph ph-check-circle" style="color:#22c55e; font-size:18px;"></i>
            <span style="font-weight:700; color:#22c55e;">Correct</span>
          </div>
          <p style="font-size:14px; color:#111; margin:0;">${quizQuestions[i].question}</p>
        </div>
      `;
    } else {
      const correctAnswer = quizQuestions[i].options[quizQuestions[i].correct];
      return `
        <div style="background:#fff5f5; border:1px solid #ffd0d0; border-radius:12px; padding:16px; margin-bottom:12px; text-align:left;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
            <i class="ph ph-x-circle" style="color:#e60023; font-size:18px;"></i>
            <span style="font-weight:700; color:#e60023;">Incorrect</span>
          </div>
          <p style="font-size:14px; color:#111; margin:0 0 8px;">${quizQuestions[i].question}</p>
          <p style="font-size:13px; color:#22c55e; font-weight:600; margin:0;">
            <i class="ph ph-check"></i> Correct answer: ${correctAnswer}
          </p>
        </div>
      `;
    }
  }).join("");

  const wrongOnes = userAnswers.filter(function(a) { return !a.correct; });
  const videosHTML = wrongOnes.length > 0 ? `
    <h4 style="font-size:16px; font-weight:700; margin:24px 0 12px; text-align:left;">Topics to review:</h4>
    ${wrongOnes.map(function(a) {
      const thumb = getYoutubeThumbnail(a.video);
      return `
        <a href="${a.video}" target="_blank" style="display:block; text-decoration:none; margin-bottom:16px;">
          <div style="position:relative; border-radius:8px; overflow:hidden;">
            <img src="${thumb}" style="width:100%; display:block; border-radius:8px;">
            <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); background:rgba(0,0,0,0.7); border-radius:50%; width:48px; height:48px; display:flex; align-items:center; justify-content:center;">
              <i class="ph ph-play" style="color:#fff; font-size:24px;"></i>
            </div>
          </div>
          <p style="font-size:13px; color:#e60023; font-weight:600; margin:8px 0 0; text-align:left;">
            <i class="ph ph-youtube-logo"></i> Watch: ${a.question.substring(0, 50)}...
          </p>
        </a>
      `;
    }).join("")}
  ` : "";

  if (score === 3) {
    failDiv.innerHTML = `
      <i class="ph ph-check-circle" style="font-size:56px; color:#22c55e;"></i>
      <h3 style="margin:16px 0 8px;">You passed!</h3>
      <p style="color:#767676; margin-bottom:24px;">Excellent! You scored 3 out of 3.</p>
      ${summaryHTML}
      <button id="access-btn" style="background-color:#22c55e; color:#fff; border:none; padding:16px 40px; border-radius:25px; font-size:16px; font-weight:700; cursor:pointer; font-family:'Nunito',sans-serif; margin-top:16px; width:100%;">
        Access Find Me
      </button>
    `;
    document.querySelector("#access-btn").addEventListener("click", unlockFaceSearch);
  } else {
    failDiv.innerHTML = `
      <i class="ph ph-x-circle" style="font-size:56px; color:#e60023;"></i>
      <h3 style="margin:16px 0 8px;">You scored ${score} out of 3</h3>
      <p style="color:#767676; margin-bottom:24px;">You need 3/3 to pass. Review the topics you missed below.</p>
      ${summaryHTML}
      ${videosHTML}
      <button id="quiz-retry" style="background:none; border:2px solid #e60023; color:#e60023; padding:12px 24px; border-radius:25px; font-weight:700; font-size:15px; cursor:pointer; font-family:'Nunito',sans-serif; margin-top:16px; width:100%;">
        Try Again
      </button>
    `;
    document.querySelector("#quiz-retry").addEventListener("click", startQuiz);
  }
}

document.querySelector("#quiz-next").addEventListener("click", function() {
  const selected = document.querySelector(".option-btn.selected");
  const selectedIndex = parseInt(selected.dataset.index);
  const q = quizQuestions[currentQuestion];

  userAnswers.push({
    question: q.question,
    correct: selectedIndex === q.correct,
    video: q.video
  });

  if (selectedIndex === q.correct) score++;
  currentQuestion++;

  if (currentQuestion < 3) {
    loadQuestion();
  } else {
    showResults();
  }
});

// Load face recognition models when page is ready
document.addEventListener('DOMContentLoaded', function() {
  loadModels(). then(function() {
    console.log("Models ready");
  })
});
document.querySelector('#quiz-close-btn').addEventListener('click', function() {
  document.querySelector('#quiz-modal').style.display = 'none';
});

// TESTING SHORTCUT — set to false when going live
const TESTING = false;

verifyBtn.addEventListener("click", function() {
  if (TESTING) {
    unlockFaceSearch();
    return;
  }
  const user = auth.currentUser;
  if (!user) {
    alert("Please login first before verifying!");
  } else {
    document.querySelector("#quiz-modal").style.display = "flex";
    startQuiz();
  }
});

async function searchByFace(imageElement) {
  const resultDiv = document.createElement("div");
  resultDiv.innerHTML = "<p style='text-align:center; padding:20px;'>Searching... please wait</p>";
  document.querySelector("#face-search").appendChild(resultDiv);

 if (!modelsLoaded) {
   resultDiv.innerHTML = "<p style='text-align:center; padding:20px;'>Loading face recognition... please wait</p>";
   await new Promise(function(resolve) {
     const interval = setInterval(function() {
       if (modelsLoaded) {
         clearInterval(interval);
         resolve();
       }
     }, 300);
   });
 }

  
  console.log("Starting face search...");

  const queryDescriptor = await faceapi
    .detectSingleFace(imageElement)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!queryDescriptor) {
    resultDiv.innerHTML = "<p style='text-align:center; color:#e60023; padding:20px;'>No face detected! Please use a clearer photo.</p>";
    return;
  }

  console.log("Face detected in uploaded photo!");

  const snapshot = await new Promise(function(resolve) {
    onValue(ref(db, "photos"), resolve, { onlyOnce: true });
  });

  if (!snapshot.exists()) {
    resultDiv.innerHTML = "<p style='text-align:center; color:#767676; padding:20px;'>No photos in gallery yet!</p>";
    return;
  }

  const matches = [];
  const photoEntries = [];

  snapshot.forEach(function(child) {
    photoEntries.push(child.val());
  });

  console.log("Total gallery photos to search:", photoEntries.length);

  let searched = 0;
 const total = photoEntries.length;

 for (const photo of photoEntries) {
  searched++;
  resultDiv.innerHTML = `<p style='text-align:center; padding:20px; color:#767676;'>Searching ${searched}  out of ${total} photos...</p>`;
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise(function(resolve) {
      img.onload = resolve;
      img.onerror = resolve;
      img.src = photo.url;
    });
     if (img.naturalWidth === 0 || img.naturalHeight === 0) {
      console.log("image failed to load or is invalid:", photo.url);
      continue;
     }

    console.log("Image loaded, naturalWidth:", img.naturalWidth); 

    const descriptor = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (descriptor) {
      const distance = faceapi.euclideanDistance(
        queryDescriptor.descriptor,
        descriptor.descriptor
      );
      console.log("Distance for photo:", distance);
      if (distance < 0.5) {
        matches.push(photo);
      }
    }
  } catch (err) {
    console.log("Error processing image:", err);
  }
}

  console.log("Matches found:", matches.length);

  if (matches.length === 0) {
    resultDiv.innerHTML = `
      <p style='text-align:center; color:#767676; padding:20px;'>No matching photos found. Try a different photo!</p>
      <div style="text-align:center;">
      <button onclick="this.closest('div').parentElement.remove(); document.querySelector('#upload-preview').style.display='none';" style="background:none; border:2px solid #e60023; color:#e60023; padding:10px 24px; border-radius:25px; font-weight:700; cursor:pointer; font-family:'Nunito',sans-serif;">
        Try Another Photo
      </button>
      </div>
    `;
  } else {
    resultDiv.innerHTML = `
      <div style="text-align:center; margin-bottom:16px;">
        <button onclick="this.closest('div').parentElement.remove(); document.querySelector('#upload-preview').style.display='none';" style="background:none; border:2px solid #e60023; color:#e60023; padding:10px 24px; border-radius:25px; font-weight:700; cursor:pointer; font-family:'Nunito',sans-serif;">
          Search Again
        </button>
      </div>
      <h3 style="font-size:18px; font-weight:700; margin-bottom:16px; text-align:center;">Found ${matches.length} posible photo${matches.length !== 1 ? "s" : ""}!</h3>
      <div style="columns:2; gap:12px;">
        ${matches.map(function(photo) { return `
          <div style="margin-bottom:12px; border-radius:12px; overflow:hidden;">
            <img src="${photo.url}" style="width:100%; display:block; border-radius:12px;">
            <a href="${photo.url}" download style="display:block; background:#e60023; color:#fff; text-align:center; padding:8px; font-weight:700; text-decoration:none; border-radius:0 0 12px 12px;">
              Download
            </a>
          </div>
        `; }).join("")}
      </div>
    `;
  }
}