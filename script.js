const videos = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4"
];

const SPEED = 0.7;

const players = [
  document.getElementById("videoA"),
  document.getElementById("videoB")
];

const status = document.getElementById("status");

let active = 0;
let current = 0;
let nextReadyPromise = null;
let switching = false;

async function prepare(player, index) {
  player.pause();
  player.muted = true;
  player.volume = 0;
  player.playbackRate = SPEED;
  player.preload = "auto";
  player.src = videos[index];
  player.load();

  if (player.readyState >= 3) return;

  await new Promise((resolve, reject) => {
    player.addEventListener("canplay", resolve, { once: true });
    player.addEventListener("error", reject, { once: true });
  });

  player.playbackRate = SPEED;
}

async function start() {
  try {
    await prepare(players[0], 0);
    await players[0].play();

    nextReadyPromise = prepare(players[1], 1)
      .catch(error => {
        status.textContent = "تعذر تحميل الفيديو التالي";
        throw error;
      });

    status.textContent = "";
  } catch (error) {
    status.textContent = "تأكد من أسماء الفيديوهات ومجلد videos";
  }
}

async function nextVideo() {
  if (switching) return;
  switching = true;

  const oldPlayer = players[active];
  const nextPlayer = players[1 - active];

  try {
    await nextReadyPromise;

    nextPlayer.muted = true;
    nextPlayer.playbackRate = SPEED;
    await nextPlayer.play();

    nextPlayer.classList.add("active");
    oldPlayer.classList.remove("active");

    active = 1 - active;
    current = (current + 1) % videos.length;

    const following = (current + 1) % videos.length;

    await new Promise(resolve => setTimeout(resolve, 180));

    oldPlayer.pause();

    nextReadyPromise = prepare(oldPlayer, following);
  } catch (error) {
    status.textContent = "عم نحاول نجهز الفيديو التالي...";
  } finally {
    switching = false;
  }
}

players.forEach(player => {
  player.addEventListener("ended", nextVideo);
});

start();
