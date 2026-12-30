const VIDEO_FILE = "videos/video.mp4";

const SPEED = 0.3;
const FADE_TIME = 1.2;

const videos = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

const statusBox = document.getElementById("status");

let front = 0;
let switching = false;
let ready = false;
let preparing = false;

function prepare(video) {
  return new Promise((resolve, reject) => {
    video.pause();
    video.muted = true;
    video.volume = 0;
    video.playbackRate = SPEED;
    video.src = VIDEO_FILE;
    video.load();

    const success = () => {
      cleanup();
      resolve();
    };

    const failure = () => {
      cleanup();
      reject(new Error("تعذر تحميل الفيديو"));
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
    await prepare(videos[0]);

    await videos[0].play();

    videos[0].classList.add("active");
    statusBox.classList.add("hidden");

    prepareNext();
    monitor();

  } catch (error) {
    statusBox.textContent =
      "تعذر تشغيل الفيديو. تأكد من وجود videos/video.mp4";
  }
}

async function prepareNext() {
  if (preparing || ready) return;

  preparing = true;

  const next = 1 - front;

  try {
    await prepare(videos[next]);

    videos[next].currentTime = 0;
    videos[next].playbackRate = SPEED;

    ready = true;

  } catch (error) {
    console.error("Video preparation error:", error);
  }

  preparing = false;
}

function monitor() {
  const active = videos[front];

  active.ontimeupdate = () => {
    if (switching || !ready) return;

    const remaining =
      active.duration - active.currentTime;

    if (
      Number.isFinite(remaining) &&
      remaining <= FADE_TIME
    ) {
      repeatVideo();
    }
  };

  active.onended = () => {
    if (ready && !switching) {
      repeatVideo();
    }
  };
}

async function repeatVideo() {
  if (switching || !ready) return;

  switching = true;
  ready = false;

  const next = 1 - front;
  const old = front;

  try {
    videos[next].currentTime = 0;
    videos[next].playbackRate = SPEED;

    await videos[next].play();

    // إظهار النسخة الجديدة من الفيديو
    videos[next].classList.add("active");

    front = next;

    setTimeout(() => {
      videos[old].classList.remove("active");

      videos[old].pause();
      videos[old].removeAttribute("src");
      videos[old].load();

      switching = false;

      prepareNext();
      monitor();

    }, FADE_TIME * 1000 + 200);

  } catch (error) {
    switching = false;
    console.error("Repeat error:", error);
  }
}

start();
