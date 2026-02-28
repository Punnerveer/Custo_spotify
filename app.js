const assets = {
  images: [
    "assets/images/cover-1.jpg",
    "assets/images/cover-2.jpg",
    "assets/images/cover-3.jpg",
    "assets/images/cover-4.jpg",
    "assets/images/cover-5.jpg",
    "assets/images/cover-6.jpg",
    "assets/images/cover-7.jpg",
    "assets/images/cover-8.jpg",
  ],
  audio: [
    "assets/audio/track-1.mp3",
    "assets/audio/track-2.mp3",
    "assets/audio/track-3.mp3",
    "assets/audio/track-4.mp3",
    "assets/audio/track-5.mp3",
    "assets/audio/track-6.mp3",
    "assets/audio/track-7.mp3",
    "assets/audio/track-8.mp3",
  ],
};

const playlists = [
  { name: "Focus Flow", tracks: 18 },
  { name: "Night Drive", tracks: 24 },
  { name: "Lo-Fi Vault", tracks: 40 },
  { name: "Deep Work", tracks: 15 },
  { name: "Chillwave", tracks: 22 },
];

const cardsRecent = [
  { title: "Evening Drift", desc: "Late-night synths", cover: assets.images[0] },
  { title: "Cafe Coding", desc: "Coffeehouse beats", cover: assets.images[1] },
  { title: "Coastal Calm", desc: "Waves + ambient", cover: assets.images[2] },
  { title: "Skyline Run", desc: "Motion & energy", cover: assets.images[3] },
  { title: "Sleep Tapes", desc: "Soft & slow", cover: assets.images[4] },
  { title: "Golden Hour", desc: "Warm guitars", cover: assets.images[5] },
];

const cardsMade = [
  { title: "Daily Mix 1", desc: "For Focus", cover: assets.images[6] },
  { title: "Daily Mix 2", desc: "For Chill", cover: assets.images[7] },
  { title: "Daily Mix 3", desc: "For Energy", cover: assets.images[1] },
  { title: "Daily Mix 4", desc: "For Study", cover: assets.images[2] },
  { title: "Daily Mix 5", desc: "For Flow", cover: assets.images[3] },
  { title: "Daily Mix 6", desc: "For Ambient", cover: assets.images[0] },
];

const tracks = [
  { id: 1, title: "Amalgam", artist: "Pixabay", vibe: "focus", cover: assets.images[0], src: assets.audio[0] },
  { id: 2, title: "Beyond Horizons", artist: "Pixabay", vibe: "chill", cover: assets.images[1], src: assets.audio[1] },
  { id: 3, title: "One Step Closer", artist: "Pixabay", vibe: "energy", cover: assets.images[2], src: assets.audio[2] },
  { id: 4, title: "Soaring Heights", artist: "Pixabay", vibe: "focus", cover: assets.images[3], src: assets.audio[3] },
  { id: 5, title: "Vinee Heights", artist: "Pixabay", vibe: "chill", cover: assets.images[4], src: assets.audio[4] },
  { id: 6, title: "Autumn Is Coming", artist: "Pixabay", vibe: "energy", cover: assets.images[5], src: assets.audio[5] },
  { id: 7, title: "Above The Waves", artist: "Pixabay", vibe: "focus", cover: assets.images[6], src: assets.audio[6] },
  { id: 8, title: "Good And Bad", artist: "Pixabay", vibe: "chill", cover: assets.images[7], src: assets.audio[7] },
];

const state = {
  playing: false,
  current: null,
  volume: 65,
  liked: new Set(),
  filter: "all",
  search: "",
  queueOpen: false,
};

const playlistList = document.getElementById("playlist-list");
const recentGrid = document.getElementById("recent-grid");
const madeGrid = document.getElementById("made-grid");
const trackList = document.getElementById("track-list");
const nowTitle = document.getElementById("now-title");
const nowArtist = document.getElementById("now-artist");
const nowLike = document.getElementById("now-like");
const nowCover = document.getElementById("now-cover");
const progressEl = document.getElementById("progress");
const timeCurrent = document.getElementById("time-current");
const timeTotal = document.getElementById("time-total");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const queueBtn = document.getElementById("queue");
const queuePanel = document.getElementById("queue-panel");
const queueList = document.getElementById("queue-list");
const queueClose = document.getElementById("queue-close");
const searchInput = document.getElementById("search");
const volumeEl = document.getElementById("volume");

const audio = new Audio();
const durationMap = new Map();

audio.preload = "metadata";
audio.volume = state.volume / 100;

function formatTime(seconds) {
  if (!seconds || Number.isNaN(seconds)) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

function getDuration(track) {
  return durationMap.get(track.id) || 0;
}

function renderPlaylists() {
  playlistList.innerHTML = playlists
    .map((p) => `<div class="playlist-item">${p.name}<span>${p.tracks}</span></div>`)
    .join("");
}

function renderCards(list, target) {
  target.innerHTML = list
    .map(
      (c) => `
      <div class="card">
        <div class="cover" style="background-image: url('${c.cover}')"></div>
        <h4>${c.title}</h4>
        <p>${c.desc}</p>
      </div>
    `
    )
    .join("");
}

function filteredTracks() {
  return tracks.filter((t) => {
    const matchesFilter = state.filter === "all" || t.vibe === state.filter;
    const matchesSearch = `${t.title} ${t.artist}`
      .toLowerCase()
      .includes(state.search.toLowerCase());
    return matchesFilter && matchesSearch;
  });
}

function renderTracks() {
  const data = filteredTracks();
  trackList.innerHTML = data
    .map(
      (t) => `
      <div class="track ${state.current?.id === t.id ? "active" : ""}" data-id="${t.id}">
        <div class="thumb" style="background-image: url('${t.cover}')"></div>
        <div class="meta">
          <strong>${t.title}</strong>
          <span>${t.artist}</span>
        </div>
        <div class="badges">
          <div class="badge">${t.vibe}</div>
          <div class="badge">${formatTime(getDuration(t))}</div>
        </div>
      </div>
    `
    )
    .join("");
}

function updateNowUI(track) {
  nowTitle.textContent = track.title;
  nowArtist.textContent = track.artist;
  nowLike.textContent = state.liked.has(track.id) ? "♥" : "♡";
  nowCover.style.backgroundImage = `url('${track.cover}')`;
}

function setCurrent(track, autoplay = false) {
  state.current = track;
  updateNowUI(track);
  progressEl.value = 0;
  timeCurrent.textContent = "0:00";
  timeTotal.textContent = formatTime(getDuration(track));
  audio.src = track.src;
  audio.load();
  renderTracks();
  renderQueue();
  if (autoplay) {
    safePlay();
  }
}

function safePlay() {
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      state.playing = false;
      playBtn.textContent = "▶";
    });
  }
}

function togglePlay() {
  if (!state.current) {
    const first = filteredTracks()[0];
    if (!first) return;
    setCurrent(first, true);
    return;
  }
  if (audio.paused) {
    safePlay();
  } else {
    audio.pause();
  }
}

function nextTrack() {
  const data = filteredTracks();
  if (!data.length) return;
  const idx = data.findIndex((t) => t.id === state.current?.id);
  const next = data[(idx + 1) % data.length];
  setCurrent(next, true);
}

function prevTrack() {
  const data = filteredTracks();
  if (!data.length) return;
  const idx = data.findIndex((t) => t.id === state.current?.id);
  const prev = data[(idx - 1 + data.length) % data.length];
  setCurrent(prev, true);
}

function renderQueue() {
  const data = filteredTracks();
  if (!state.current) {
    queueList.innerHTML = "<div class=\"queue-item\">Pick a track</div>";
    return;
  }
  const idx = data.findIndex((t) => t.id === state.current.id);
  const nextItems = data.slice(idx + 1).concat(data.slice(0, idx));
  queueList.innerHTML = nextItems
    .map(
      (t) => `
      <div class="queue-item">
        <span>${t.title}</span>
        <span>${formatTime(getDuration(t))}</span>
      </div>
    `
    )
    .join("");
}

function ensureCurrentVisible() {
  const data = filteredTracks();
  if (!data.length) return;
  if (state.current && data.some((t) => t.id === state.current.id)) return;
  setCurrent(data[0], false);
}

function preloadDurations() {
  tracks.forEach((track) => {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.src;
    probe.addEventListener("loadedmetadata", () => {
      durationMap.set(track.id, Math.floor(probe.duration || 0));
      renderTracks();
      renderQueue();
    });
  });
}

renderPlaylists();
renderCards(cardsRecent, recentGrid);
renderCards(cardsMade, madeGrid);
renderTracks();
preloadDurations();

trackList.addEventListener("click", (e) => {
  const target = e.target.closest(".track");
  if (!target) return;
  const id = Number(target.dataset.id);
  const track = tracks.find((t) => t.id === id);
  setCurrent(track, true);
});

playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", prevTrack);

nowLike.addEventListener("click", () => {
  if (!state.current) return;
  if (state.liked.has(state.current.id)) {
    state.liked.delete(state.current.id);
  } else {
    state.liked.add(state.current.id);
  }
  nowLike.textContent = state.liked.has(state.current.id) ? "♥" : "♡";
});

progressEl.addEventListener("input", (e) => {
  if (!state.current || !audio.duration) return;
  const pct = Number(e.target.value) / 100;
  audio.currentTime = Math.floor(audio.duration * pct);
});

queueBtn.addEventListener("click", () => {
  state.queueOpen = !state.queueOpen;
  queuePanel.classList.toggle("open", state.queueOpen);
});

queueClose.addEventListener("click", () => {
  state.queueOpen = false;
  queuePanel.classList.remove("open");
});

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  ensureCurrentVisible();
  renderTracks();
  renderQueue();
});

const filterButtons = document.querySelectorAll(".filters .chip");
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.filter = btn.dataset.filter;
    ensureCurrentVisible();
    renderTracks();
    renderQueue();
  });
});

volumeEl.value = state.volume;
volumeEl.addEventListener("input", (e) => {
  state.volume = Number(e.target.value);
  audio.volume = state.volume / 100;
});

audio.addEventListener("loadedmetadata", () => {
  if (!state.current) return;
  durationMap.set(state.current.id, Math.floor(audio.duration || 0));
  timeTotal.textContent = formatTime(getDuration(state.current));
  renderTracks();
  renderQueue();
});

audio.addEventListener("timeupdate", () => {
  if (!state.current || !audio.duration) return;
  const current = Math.floor(audio.currentTime);
  const pct = (current / audio.duration) * 100;
  timeCurrent.textContent = formatTime(current);
  progressEl.value = pct;
});

audio.addEventListener("ended", () => {
  nextTrack();
});

audio.addEventListener("play", () => {
  state.playing = true;
  playBtn.textContent = "⏸";
});

audio.addEventListener("pause", () => {
  state.playing = false;
  playBtn.textContent = "▶";
});

// Hero quick play
const heroPlay = document.getElementById("hero-play");
heroPlay.addEventListener("click", () => {
  if (!state.current) {
    setCurrent(tracks[0], true);
    return;
  }
  safePlay();
});
