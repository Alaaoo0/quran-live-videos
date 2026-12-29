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

function prepare(video, index) {
  return new Promise((resolve, reject) => {
    video.muted = true;
    video.volume = 0;
    video.src = playlist[index];
    video.load();

    video.oncanplay = () => resolve();
    video.onerror = () => reject(
      new Error("تعذر تحميل " + playlist[index])
    );
  });
}

async function start() {
  try {
    await prepare(players[0], 0);

    await players[0].play();

    players[0].classList.add("active");
    statusBox.classList.add("hidden");

    scheduleNext();

  } catch (error) {
    statusBox.textContent =
      "تأكد من رفع الفيديوهات السبعة بالأسماء الصحيحة";
  }
}

function scheduleNext() {
  const video = players[front];

  const check = () => {
    if (switching) return;

    const remaining =
      video.duration - video.currentTime;

    if (
      Number.isFinite(remaining) &&
      remaining <= FADE_SECONDS + 0.15
    ) {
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
  }, { once: true });
}

async function transitionToNext() {
  const nextIndex = (current + 1) % playlist.length;
  const back = 1 - front;
  const nextVideo = players[back];

  try {
    await prepare(nextVideo, nextIndex);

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
    statusBox.textContent =
      "تعذر تشغيل الفيديو التالي";
  }
}

start();
