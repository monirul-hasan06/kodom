const intro = document.getElementById("intro");
const openBtn = document.getElementById("openBtn");
const music = document.getElementById("music");
const lyricLine = document.getElementById("lyricLine");
const playPauseBtn = document.getElementById("playPauseBtn");
const restartBtn = document.getElementById("restartBtn");
const currentTimeEl = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const progressThumb = document.getElementById("progressThumb");
const timeTooltip = document.getElementById("timeTooltip");
const hoverLine = document.getElementById("hoverLine");
const rain = document.getElementById("rain");
const petals = document.getElementById("petals");

/*
  Editable lyric timing
  time = গান শুরু হওয়ার কত second পরে line উঠবে
*/
const lyrics = [
  { time: 0.0, text: "♪" },
  { time: 4.0, text: "এখানে প্রথম lyric line বসাও" },
  { time: 10.5, text: "এখানে দ্বিতীয় lyric line বসাও" },
  { time: 17.0, text: "এখানে তোমার মূল lyric line বসাও" },
  { time: 25.0, text: "এখানে পরের lyric line বসাও" },
  { time: 34.0, text: "এখানে আরেকটি lyric line বসাও" },
  { time: 44.0, text: "এখানে শেষের lyric line বসাও" },
  { time: 56.0, text: "♪" }
];

let activeIndex = -1;
let rafId = null;
let syncStarted = false;
let dragging = false;

function formatTime(time) {
  const safeTime = Math.max(0, Math.floor(time));
  const minutes = String(Math.floor(safeTime / 60)).padStart(2, "0");
  const seconds = String(safeTime % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function showLyric(text) {
  lyricLine.classList.remove("show");
  setTimeout(() => {
    lyricLine.textContent = text;
    lyricLine.classList.add("show");
  }, 150);
}

function getDuration() {
  return music.duration && Number.isFinite(music.duration) ? music.duration : 60;
}

function setProgressVisual(percent) {
  const safePercent = Math.min(Math.max(percent, 0), 1);
  progressFill.style.width = `${safePercent * 100}%`;
  progressThumb.style.left = `${safePercent * 100}%`;
}

function updateUI() {
  const current = music.currentTime || 0;
  const duration = getDuration();

  currentTimeEl.textContent = formatTime(current);
  durationTimeEl.textContent = formatTime(duration);
  if (!dragging) {
    setProgressVisual(current / duration);
  }

  let nextIndex = 0;
  for (let i = 0; i < lyrics.length; i++) {
    if (current >= lyrics[i].time) nextIndex = i;
    else break;
  }

  if (nextIndex !== activeIndex) {
    activeIndex = nextIndex;
    showLyric(lyrics[activeIndex].text);
  }

  rafId = requestAnimationFrame(updateUI);
}

async function startPlayback() {
  try {
    await music.play();
    playPauseBtn.textContent = "Pause";
    if (!syncStarted) {
      syncStarted = true;
      updateUI();
    }
  } catch (err) {
    console.log("Playback could not start automatically.", err);
  }
}

openBtn.addEventListener("click", async () => {
  intro.classList.add("hide");
  music.currentTime = 0;
  await startPlayback();
});

playPauseBtn.addEventListener("click", async () => {
  if (music.paused) {
    await startPlayback();
  } else {
    music.pause();
    playPauseBtn.textContent = "Play";
  }
});

restartBtn.addEventListener("click", async () => {
  music.currentTime = 0;
  activeIndex = -1;
  showLyric("♪");
  await startPlayback();
});

music.addEventListener("loadedmetadata", () => {
  durationTimeEl.textContent = formatTime(getDuration());
});

music.addEventListener("ended", () => {
  playPauseBtn.textContent = "Play";
});

function updateTooltip(clientX, commit = false) {
  const rect = progressBar.getBoundingClientRect();
  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const percent = x / rect.width;
  const time = percent * getDuration();

  timeTooltip.textContent = formatTime(time);
  timeTooltip.style.left = `${x}px`;
  timeTooltip.style.opacity = "1";

  hoverLine.style.left = `${x}px`;
  hoverLine.style.opacity = "1";

  if (dragging) {
    setProgressVisual(percent);
  }

  if (commit) {
    music.currentTime = time;
  }
}

function hideTooltip() {
  if (dragging) return;
  timeTooltip.style.opacity = "0";
  hoverLine.style.opacity = "0";
}

progressBar.addEventListener("pointerdown", (e) => {
  dragging = true;
  progressBar.setPointerCapture(e.pointerId);
  updateTooltip(e.clientX, true);
});

progressBar.addEventListener("pointermove", (e) => {
  updateTooltip(e.clientX, dragging);
});

progressBar.addEventListener("pointerup", (e) => {
  updateTooltip(e.clientX, true);
  dragging = false;
  setTimeout(hideTooltip, 700);
});

progressBar.addEventListener("pointerleave", hideTooltip);
progressBar.addEventListener("mouseenter", () => {});
progressBar.addEventListener("mousemove", (e) => {
  if (!dragging) updateTooltip(e.clientX, false);
});

function makeRain() {
  for (let i = 0; i < 105; i++) {
    const drop = document.createElement("span");
    drop.className = "drop";
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.opacity = 0.1 + Math.random() * 0.34;
    drop.style.animationDuration = `${0.8 + Math.random() * 0.9}s`;
    drop.style.animationDelay = `${Math.random() * 2}s`;
    rain.appendChild(drop);
  }
}

function makePetals() {
  for (let i = 0; i < 22; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    const size = 11 + Math.random() * 13;
    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 8}s`;
    petal.style.animationDelay = `${Math.random() * 5}s`;
    petals.appendChild(petal);
  }
}

music.currentTime = 0;
currentTimeEl.textContent = "00:00";
durationTimeEl.textContent = "01:00";
setProgressVisual(0);

makeRain();
makePetals();
showLyric("♪");
