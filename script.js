const playlist = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4",
  "videos/video7.mp4"
];

const videos = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

const statusBox = document.getElementById("status");

const SPEED = 0.5;
const FADE_TIME = 1.2;

let current = 0;
let front = 0;
let switching = false;
let ready = false;
let loading = false;

function hideLoading() {
  statusBox.classList.add("hidden");
}

function prepare(video, index) {
  return new Promise((resolve, reject) => {
    video.pause();
    video.muted = true;
    video.volume = 0;
    video.playbackRate = SPEED;
    video.src = playlist[index];
    video.load();

    const success = () => {
      cleanup();
      resolve();
    };

    const failure = () => {
      cleanup();
      reject(new Error("تعذر تحميل " + playlist[index]));
    };

    function cleanup() {
      video.removeEventListener("canplay", success);
      video.removeEventListener("error", failure);
    }

    video.addEventListener("canplay", success);
    video.addEventListener("error", failure);
  });
}

async function start() {
  try {
    await prepare(videos[0], 0);

    await videos[0].play();

    videos[0].classList.add("active");

    hideLoading();

    preloadNext();
    monitor();

  } catch (error) {
    statusBox.textContent =
      "تعذر تشغيل الفيديو الأول. تأكد من الملفات.";
  }
}

async function preloadNext() {
  if (loading || ready) return;

  loading = true;

  const next = 1 - front;
  const nextIndex = (current + 1) % playlist.length;

  try {
    await prepare(videos[next], nextIndex);

    ready = true;

    if (videos[front].ended) {
      changeVideo();
    }

  } catch (error) {
    console.error(error);
  }

  loading = false;
}

function monitor() {
  const active = videos[front];

  active.ontimeupdate = () => {
    if (switching) return;

    const remaining =
      active.duration - active.currentTime;

    if (
      ready &&
      Number.isFinite(remaining) &&
      remaining <= FADE_TIME
    ) {
      changeVideo();
    }
  };

  active.onended = () => {
    if (ready && !switching) {
      changeVideo();
    }
  };
}

async function changeVideo() {
  if (switching || !ready) return;

  switching = true;
  ready = false;

  const next = 1 - front;
  const old = front;

  try {
    videos[next].currentTime = 0;
    videos[next].playbackRate = SPEED;

    await videos[next].play();

    // إظهار الفيديو الجديد قبل إخفاء القديم
    videos[next].classList.add("active");

    front = next;
    current = (current + 1) % playlist.length;

    setTimeout(() => {

      videos[old].classList.remove("active");

      videos[old].pause();
      videos[old].removeAttribute("src");
      videos[old].load();

      switching = false;

      preloadNext();
      monitor();

    }, FADE_TIME * 1000 + 200);

  } catch (error) {
    switching = false;
    console.error("Playback error:", error);
  }
}

start();
