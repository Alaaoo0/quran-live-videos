const videos = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4"
];

const SPEED = 0.6;
const SWITCH_EARLY = 0.25;

const players = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

let active = 0;
let current = 0;
let nextReady = null;
let switching = false;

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
  await prepare(players[0], 0);

  players[0].classList.add("active");
  await players[0].play();

  nextReady = prepare(players[1], 1);
}

async function switchVideo() {
  if (switching) return;
  switching = true;

  const oldPlayer = players[active];
  const newPlayer = players[1 - active];

  try {
    await nextReady;

    newPlayer.currentTime = 0;
    newPlayer.playbackRate = SPEED;
    newPlayer.muted = true;

    await newPlayer.play();

    // تبديل مباشر بعد بدء الفيديو الجديد
    newPlayer.classList.add("active");
    oldPlayer.classList.remove("active");

    active = 1 - active;
    current = (current + 1) % videos.length;

    oldPlayer.pause();

    const nextIndex = (current + 1) % videos.length;
    nextReady = prepare(oldPlayer, nextIndex);

  } catch (error) {
    console.error("Switch error:", error);
  } finally {
    switching = false;
  }
}

// نبدأ التبديل قبل نهاية الفيديو
players.forEach(player => {
  player.addEventListener("timeupdate", () => {
    if (
      player !== players[active] ||
      switching ||
      !Number.isFinite(player.duration)
    ) return;

    const remaining = player.duration - player.currentTime;

    if (remaining <= SWITCH_EARLY) {
      switchVideo();
    }
  });
});

start().catch(console.error);
