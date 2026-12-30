
const videos = [
  "videos/video1.mp4",
  "videos/video2.mp4",
  "videos/video3.mp4",
  "videos/video4.mp4",
  "videos/video5.mp4",
  "videos/video6.mp4"
];

const SPEED = 0.3;

const player = document.getElementById("player");
let current = 0;

player.muted = true;
player.volume = 0;
player.playbackRate = SPEED;

function playVideo(index) {
  current = index;
  player.src = videos[current];
  player.muted = true;
  player.load();

  player.oncanplay = () => {
    player.playbackRate = SPEED;
    player.play().catch(() => {});
  };
}

player.addEventListener("ended", () => {
  const next = (current + 1) % videos.length;
  playVideo(next);
});

player.addEventListener("ratechange", () => {
  if (player.playbackRate !== SPEED) {
    player.playbackRate = SPEED;
  }
});

playVideo(0);
