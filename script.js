const playlist = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4",
  "videos/video7.mp4"
];

const players = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

const statusBox = document.getElementById("status");

const FADE_SECONDS = 1.2;

let current = 0;
let front = 0;
let switching = false;
let nextReady = false;
let transitionStarted = false;

function prepare(video, index) {
  return new Promise((resolve, reject) => {
    video.pause();
    video.muted = true;
    video.volume = 0;
    video.src = playlist[index];
    video.load();

    video.oncanplay = () => {
      video.oncanplay = null;
      video.onerror = null;
      resolve();
    };

    video.onerror = () => {
      reject(new Error("تعذر تحميل " + playlist[index]));
    };
  });
}

async function preloadNext() {
  const nextIndex = (current + 1) % playlist.length;
  const back = 1 - front;

  nextReady = false;

  try {
    await prepare(players[back], nextIndex);
    nextReady = true;

    if (players[front].ended) {
      transitionToNext();
    }
  } catch (error) {
    statusBox.textContent = "تعذر تحميل الفيديو التالي";
    statusBox.classList.remove("hidden");
  }
}

async function start() {
  try {
    await prepare(players[0], 0);
    await players[0].play();

    players[0].classList.add("active");
    statusBox.classList.add("hidden");

    preloadNext();
    scheduleNext();

  } catch (error) {
    statusBox.textContent = "تأكد من رفع الفيديوهات السبعة";
  }
}

function scheduleNext() {
  const video = players[front];

  video.ontimeupdate = () => {
    const remaining = video.duration - video.currentTime;

    if (
      !switching &&
      nextReady &&
      Number.isFinite(remaining) &&
      remaining <= FADE_SECONDS
    ) {
      transitionToNext();
    }
  };

  video.onended = () => {
    if (!switching && nextReady) {
      transitionToNext();
    }
  };
}

async function transitionToNext() {
  if (switching || !nextReady) return;

  switching = true;
  transitionStarted = true;

  const back = 1 - front;
  const nextVideo = players[back];
  const oldVideo = players[front];

  try {
    nextVideo.currentTime = 0;
    await nextVideo.play();

    nextVideo.classList.add("active");
    oldVideo.classList.remove("active");

    const oldFront = front;

    front = back;
    current = (current + 1) % playlist.length;

    setTimeout(() => {
      oldVideo.pause();
      oldVideo.removeAttribute("src");
      oldVideo.load();

      switching = false;
      transitionStarted = false;

      preloadNext();
      scheduleNext();

    }, FADE_SECONDS * 1000 + 200);

  } catch (error) {
    switching = false;
    statusBox.textContent = "تعذر تشغيل الفيديو التالي";
    statusBox.classList.remove("hidden");
  }
}

start();
