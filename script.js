const videos = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4"
];

const SPEED = 0.6;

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
    player.preload = "auto";

    player.src = videos[index];
    player.load();

    if (player.readyState >= 3) {
      resolve();
      return;
    }

    player.addEventListener("canplay", resolve, {
      once: true
    });

    player.addEventListener("error", reject, {
      once: true
    });
  });
}

async function start() {
  try {
    await prepare(players[0], 0);

    players[0].classList.add("active");

    await players[0].play();

    // تجهيز الفيديو الثاني مسبقاً
    nextReady = prepare(players[1], 1);

  } catch (error) {
    console.error("Start error:", error);
  }
}

async function switchVideo() {
  if (switching) return;

  switching = true;

  const oldPlayer = players[active];
  const newPlayer = players[1 - active];

  try {
    // انتظار تجهيز الفيديو التالي
    await nextReady;

    newPlayer.currentTime = 0;
    newPlayer.muted = true;
    newPlayer.volume = 0;
    newPlayer.playbackRate = SPEED;

    await newPlayer.play();

    // تبديل مباشر بدون اختفاء تدريجي
    newPlayer.classList.add("active");
    oldPlayer.classList.remove("active");

    active = 1 - active;

    // الانتقال للفيديو التالي بالترتيب
    current = (current + 1) % videos.length;

    // تجهيز الفيديو الذي بعده
    const nextIndex = (current + 1) % videos.length;

    oldPlayer.pause();

    nextReady = prepare(oldPlayer, nextIndex);

  } catch (error) {
    console.error("Switch error:", error);

  } finally {
    switching = false;
  }
}

// الانتقال فقط عند انتهاء الفيديو بالكامل
players.forEach(player => {
  player.addEventListener("ended", () => {
    if (player === players[active]) {
      switchVideo();
    }
  });
});

// تشغيل أول فيديو
start();
