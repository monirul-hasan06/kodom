const intro = document.getElementById("intro");
const openBtn = document.getElementById("openBtn");
const music = document.getElementById("music");

const lyricLine = document.getElementById("lyricLine");

const playPauseBtn = document.getElementById("playPauseBtn");
const playPauseIcon = document.getElementById("playPauseIcon");
const restartBtn = document.getElementById("restartBtn");

const currentTimeEl = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");

const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const progressThumb = document.getElementById("progressThumb");
const timeTooltip = document.getElementById("timeTooltip");

const rain = document.getElementById("rain");
const petals = document.getElementById("petals");

/*
  এখানে পরে নিজের lyrics বসাবে।

  time = edited song শুরু হওয়ার কত second পর line উঠবে।

  Empty text রাখলে কিছু দেখাবে না।
  নিচের একটি lyric line তুমি আগে দিয়েছিলে, তাই সেটি example হিসেবে রাখা হয়েছে।
*/
const lyrics = [
  { time: 0, text: "♪" },
  { time: 8, text: "" },
  { time: 16, text: "এক গুচ্ছ কদম হাতে, ভিজতে চাই তোমার সাথে" },
  { time: 25, text: "" },
  { time: 36, text: "" },
  { time: 48, text: "" },
  { time: 57, text: "♪" }
];

let activeLyricIndex = -1;
let animationFrameId = null;
let isDragging = false;

function getDuration() {
  return Number.isFinite(music.duration) && music.duration > 0
    ? music.duration
    : 60;
}

function formatTime(seconds) {
  const value = Math.max(0, Math.floor(seconds || 0));
  const minutes = String(Math.floor(value / 60)).padStart(2, "0");
  const remainder = String(value % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function setPlayerIcon(isPlaying) {
  playPauseIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  playPauseBtn.setAttribute(
    "aria-label",
    isPlaying ? "Pause song" : "Play song"
  );
}

function setProgress(percent) {
  const safe = Math.min(Math.max(percent, 0), 1);
  const value = `${safe * 100}%`;

  progressFill.style.width = value;
  progressThumb.style.left = value;

  progressBar.setAttribute("aria-valuenow", String(Math.round(safe * getDuration())));
}

function showLyric(text) {
  lyricLine.classList.remove("show");

  window.setTimeout(() => {
    lyricLine.textContent = text;
    lyricLine.classList.toggle("show", Boolean(text));
  }, 120);
}

function updateLyric(currentTime) {
  let index = 0;

  for (let i = 0; i < lyrics.length; i += 1) {
    if (currentTime >= lyrics[i].time) {
      index = i;
    } else {
      break;
    }
  }

  if (index !== activeLyricIndex) {
    activeLyricIndex = index;
    showLyric(lyrics[index].text);
  }
}

function renderPlayer() {
  const duration = getDuration();
  const current = Math.min(music.currentTime || 0, duration);

  currentTimeEl.textContent = formatTime(current);
  durationTimeEl.textContent = formatTime(duration);

  if (!isDragging) {
    setProgress(current / duration);
  }

  updateLyric(current);

  if (!music.paused && !music.ended) {
    animationFrameId = requestAnimationFrame(renderPlayer);
  }
}

function startRenderLoop() {
  cancelAnimationFrame(animationFrameId);
  renderPlayer();
}

function resetPlayer() {
  music.pause();

  try {
    music.currentTime = 0;
  } catch (_) {
    // Metadata may not be loaded yet.
  }

  activeLyricIndex = -1;
  currentTimeEl.textContent = "00:00";
  durationTimeEl.textContent = formatTime(getDuration());
  setProgress(0);
  setPlayerIcon(false);
  showLyric("♪");
}

async function playSong() {
  try {
    await music.play();
    setPlayerIcon(true);
    startRenderLoop();
  } catch (error) {
    console.error("Audio playback failed:", error);
    setPlayerIcon(false);
  }
}

openBtn.addEventListener("click", async () => {
  intro.classList.add("hide");
  resetPlayer();
  await playSong();
});

playPauseBtn.addEventListener("click", async () => {
  if (music.paused) {
    await playSong();
  } else {
    music.pause();
    setPlayerIcon(false);
    renderPlayer();
  }
});

restartBtn.addEventListener("click", async () => {
  music.currentTime = 0;
  activeLyricIndex = -1;
  setProgress(0);
  showLyric("♪");
  await playSong();
});

music.addEventListener("loadedmetadata", () => {
  progressBar.setAttribute("aria-valuemax", String(Math.round(getDuration())));
  durationTimeEl.textContent = formatTime(getDuration());

  if (music.currentTime >= getDuration()) {
    music.currentTime = 0;
  }

  renderPlayer();
});

music.addEventListener("timeupdate", () => {
  if (music.paused) {
    renderPlayer();
  }
});

music.addEventListener("ended", () => {
  music.currentTime = 0;
  activeLyricIndex = -1;
  setProgress(0);
  currentTimeEl.textContent = "00:00";
  setPlayerIcon(false);
  showLyric("♪");
});

function getPointerData(clientX) {
  const rect = progressBar.getBoundingClientRect();
  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const percent = rect.width ? x / rect.width : 0;
  const time = percent * getDuration();

  return { x, percent, time, rect };
}

function showTooltip(clientX) {
  const { x, time, rect } = getPointerData(clientX);

  const edgePadding = 24;
  const tooltipX = Math.min(
    Math.max(x, edgePadding),
    Math.max(edgePadding, rect.width - edgePadding)
  );

  timeTooltip.textContent = formatTime(time);
  timeTooltip.style.left = `${tooltipX}px`;
  timeTooltip.style.opacity = "1";
}

function hideTooltip(delay = 0) {
  window.setTimeout(() => {
    if (!isDragging) {
      timeTooltip.style.opacity = "0";
    }
  }, delay);
}

function seekToPointer(clientX) {
  const { percent, time } = getPointerData(clientX);

  music.currentTime = time;
  setProgress(percent);
  currentTimeEl.textContent = formatTime(time);
  updateLyric(time);
}

progressBar.addEventListener("pointerdown", (event) => {
  isDragging = true;
  progressBar.setPointerCapture(event.pointerId);
  showTooltip(event.clientX);
  seekToPointer(event.clientX);
});

progressBar.addEventListener("pointermove", (event) => {
  showTooltip(event.clientX);

  if (isDragging) {
    seekToPointer(event.clientX);
  }
});

progressBar.addEventListener("pointerup", (event) => {
  seekToPointer(event.clientX);
  isDragging = false;
  hideTooltip(650);
});

progressBar.addEventListener("pointercancel", () => {
  isDragging = false;
  hideTooltip();
});

progressBar.addEventListener("pointerleave", () => {
  hideTooltip();
});

progressBar.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 10 : 5;

  if (event.key === "ArrowRight") {
    event.preventDefault();
    music.currentTime = Math.min(music.currentTime + step, getDuration());
    renderPlayer();
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    music.currentTime = Math.max(music.currentTime - step, 0);
    renderPlayer();
  }
});

function createRain() {
  const count = window.innerWidth < 600 ? 70 : 105;

  for (let i = 0; i < count; i += 1) {
    const drop = document.createElement("span");
    drop.className = "drop";
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.opacity = String(0.08 + Math.random() * 0.3);
    drop.style.animationDuration = `${0.8 + Math.random() * 0.9}s`;
    drop.style.animationDelay = `${Math.random() * 2}s`;
    rain.appendChild(drop);
  }
}

function createPetals() {
  const count = window.innerWidth < 600 ? 12 : 20;

  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement("span");
    const size = 10 + Math.random() * 12;

    petal.className = "petal";
    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 8}s`;
    petal.style.animationDelay = `${Math.random() * 5}s`;

    petals.appendChild(petal);
  }
}

window.addEventListener("pageshow", () => {
  resetPlayer();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && music.ended) {
    resetPlayer();
  }
});

createRain();
createPetals();
resetPlayer();
