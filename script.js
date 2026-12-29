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

let current = 0;
let front = 0;
let switching = false;
let ready = false;

const FADE = 0.8;
const PLAYBACK_SPEED = 0.5;

function loadVideo(player, index) {
  return new Promise((resolve, reject) => {
    player.pause();
    player.muted = true;
    player.volume = 0;
    player.playbackRate = PLAYBACK_SPEED;
    player.src = playlist[index];
    player.load();

    player.oncanplay = () => {
      player.oncanplay = null;
      player.onerror = null;
      resolve();
    };

    player.onerror = () => reject();
  });
}

async function start() {
  try {
    await loadVideo(videos[0], 0);
    await videos[0].play();

    videos[0].classList.add("active");

    prepareNext();
    monitor();

  } catch (error) {
    console.error("Video loading error", error);
  }
}

async function prepareNext() {
  const next = 1 - front;
  const nextIndex = (current + 1) % playlist.length;

  ready = false;

  try {
    await loadVideo(videos[next], nextIndex);
    videos[next].playbackRate = PLAYBACK_SPEED;
    ready = true;
  } catch (error) {
    console.error("Next video error", error);
  }
}

function monitor() {
  const active = videos[front];

  active.ontimeupdate = () => {
    if (switching || !ready) return;

    const remaining = active.duration - active.currentTime;

    if (
      Number.isFinite(remaining) &&
      remaining <= FADE
    ) {
      changeVideo();
    }
  };

  active.onended = () => {
    if (!switching && ready) {
      changeVideo();
    }
  };
}

async function changeVideo() {
  if (switching || !ready) return;

  switching = true;

  const next = 1 - front;
  const old = front;

  try {
    videos[next].currentTime = 0;
    videos[next].playbackRate = PLAYBACK_SPEED;

    await videos[next].play();

    videos[next].classList.add("active");

    front = next;
    current = (current + 1) % playlist.length;
    ready = false;

    setTimeout(() => {
      videos[old].classList.remove("active");
      videos[old].pause();
      videos[old].removeAttribute("src");
      videos[old].load();

      switching = false;
      prepareNext();
      monitor();

    }, FADE * 1000 + 150);

  } catch (error) {
    switching = false;
    console.error("Playback error", error);
  }
}

start();
