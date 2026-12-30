const videos = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4"
];

const SPEED = 0.6;
const FADE_TIME = 1200;

// وقت بدء الانتقال قبل نهاية الفيديو
const EARLY_START = 0.6;

const players = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

let active = 0;
let current = 0;
let nextReady = null;
let transitioning = false;

function prepare(player, index) {
  return new Promise((resolve, reject) => {
    player.pause();
    player.classList.remove("active");
    player.muted = true;
    player.volume = 0;
    player.playbackRate = SPEED;
    player.src = videos[index];
    player.load();

    if (player.readyState >= 3) {
      resolve();
      return;
    }

    player.addEventListener("canplay", resolve, { once: true });
    player.addEventListener("error", reject, { once: true });
  });
}

async function start() {
  try {
    await prepare(players[0], 0);

    players[0].classList.add("active");
    await players[0].play();

    nextReady = prepare(players[1], 1);
  } catch (error) {
    console.error("Video loading error:", error);
  }
}

async function transition() {
  if (transitioning) return;

  transitioning = true;

  const oldPlayer = players[active];
  const newPlayer = players[1 - active];

  try {
    await nextReady;

    newPlayer.currentTime = 0;
    newPlayer.playbackRate = SPEED;
    newPlayer.muted = true;

    await newPlayer.play();

    // إظهار الفيديو التالي تدريجياً
    newPlayer.classList.add("active");
    oldPlayer.classList.remove("active");

    await new Promise(resolve =>
      setTimeout(resolve, FADE_TIME)
    );

    oldPlayer.pause();

    active = 1 - active;
    current = (current + 1) % videos.length;

    const following = (current + 1) % videos.length;

    // تجهيز الفيديو الذي بعده مسبقاً
    nextReady = prepare(oldPlayer, following);

  } catch (error) {
    console.error("Transition error:", error);
  } finally {
    transitioning = false;
  }
}

players.forEach(player => {
  player.addEventListener("timeupdate", () => {
    if (!player.classList.contains("active")) return;

    if (!Number.isFinite(player.duration)) return;

    const remaining = player.duration - player.currentTime;

    if (remaining <= EARLY_START) {
      transition();
    }
  });

  player.addEventListener("ended", transition);
});

start();
