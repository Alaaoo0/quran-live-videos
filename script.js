// Put exactly seven MP4 files in /videos with these names.
const playlist = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4",
  "videos/video7.mp4"
];

const players = [document.getElementById("videoA"), document.getElementById("videoB")];
const statusBox = document.getElementById("status");
const soundButton = document.getElementById("soundButton");
const FADE_SECONDS = 1.2; // Short crossfade between clips.
let current = 0;
let front = 0;
let switching = false;
let soundEnabled = false;

function sourceFor(index) {
  return new URL(playlist[index], document.baseURI).href;
}
function showError(message) {
  statusBox.textContent = message;
  statusBox.classList.remove("hidden");
}
function prepare(video, index) {
  return new Promise((resolve, reject) => {
    video.src = sourceFor(index);
    video.load();
    const ok = () => { cleanup(); resolve(); };
    const bad = () => { cleanup(); reject(new Error("تعذر تحميل " + playlist[index])); };
    const cleanup = () => {
      video.removeEventListener("canplay", ok);
      video.removeEventListener("error", bad);
    };
    video.addEventListener("canplay", ok, {once:true});
    video.addEventListener("error", bad, {once:true});
  });
}
async function start() {
  try {
    await prepare(players[0], 0);
    players[0].muted = !soundEnabled;
    await players[0].play();
    players[0].classList.add("active");
    statusBox.classList.add("hidden");
    soundButton.classList.remove("hidden");
    scheduleNext();
  } catch (error) {
    showError("تأكد من رفع الفيديوهات السبعة داخل مجلد videos وبالأسماء الصحيحة. " + error.message);
  }
}
async function scheduleNext() {
  const video = players[front];
  const check = () => {
    if (switching) return;
    const remaining = video.duration - video.currentTime;
    if (Number.isFinite(remaining) && remaining <= FADE_SECONDS + 0.15) {
      switching = true;
      video.removeEventListener("timeupdate", check);
      transitionToNext();
    }
  };
  video.addEventListener("timeupdate", check);
  video.addEventListener("ended", () => {
    if (!switching) {
      switching = true;
      transitionToNext();
    }
  }, {once:true});
}
async function transitionToNext() {
  const nextIndex = (current + 1) % playlist.length;
  const back = 1 - front;
  const nextVideo = players[back];
  try {
    await prepare(nextVideo, nextIndex);
    nextVideo.muted = !soundEnabled;
    await nextVideo.play();
    nextVideo.classList.add("active");
    players[front].classList.remove("active");
    const oldFront = front;
    front = back;
    current = nextIndex;
    setTimeout(() => {
      players[oldFront].pause();
      players[oldFront].removeAttribute("src");
      players[oldFront].load();
      switching = false;
      scheduleNext();
    }, FADE_SECONDS * 1000 + 150);
  } catch (error) {
    showError("تعذر تشغيل الفيديو التالي: " + error.message);
  }
}
soundButton.addEventListener("click", async () => {
  soundEnabled = !soundEnabled;
  players.forEach(v => v.muted = !soundEnabled);
  soundButton.textContent = soundEnabled ? "كتم الصوت" : "تشغيل الصوت";
  if (soundEnabled) {
    try { await players[front].play(); } catch (_) {}
  }
});
start();
