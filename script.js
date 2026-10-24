const songList = [
  {
    songName: "assets/songs/brighter-days-148680.mp3",
    authorName: "Sa-re-Ga-Ma -1",
    Album: "assets/Images/ai-generated-8054611_1280.jpg",
    filterName: "Rock",
  },
  {
    songName: "assets/songs/murder-mystery-spooky.mp3",
    authorName: "Sa-re-Ga-Ma -2",
    Album: "assets/Images/for-you-1002136_1280.jpg",
    filterName: "Silent",
  },
  {
    songName: "assets/songs/old-story-from-scotland.mp3",
    authorName: "Sa-re-Ga-Ma -3",
    Album: "assets/Images/guitar-1699501_1280.jpg",
    filterName: "Rock",
  },
  {
    songName: "assets/songs/orchestral-drill-prod-by.mp3",
    authorName: "Sa-re-Ga-Ma -4",
    Album: "assets/Images/guitar-2428921_1280.jpg",
    filterName: "Dance",
  },
  {
    songName: "assets/songs/song-english-edm-296526.mp3",
    authorName: "Sa-re-Ga-Ma -5",
    Album: "assets/Images/headphones-2572030_1280.jpg",
    filterName: "Dance",
  },
  {
    songName: "assets/songs/tom-1-28537.mp3",
    authorName: "Sa-re-Ga-Ma -6",
    Album: "assets/Images/kid-6538300_1280.jpg",
    filterName: "Rock",
  },
  {
    songName: "assets/songs/type-beat-metre.mp3",
    authorName: "Sa-re-Ga-Ma -7",
    Album: "assets/Images/Sapphire-English.jpg",
    filterName: "Silent",
  },
  {
    songName: "assets/songs/us-drill-prod-by-yoshybeats.mp3",
    authorName: "Sa-re-Ga-Ma -8",
    Album: "assets/Images/size_l_1760625244.jpg",
    filterName: "Dance",
  },
];

const dropDown = document.getElementById("dropDown");
const allSongContainer = document.querySelector(".allsong");
const currentList = document.querySelector(".currentlist");
const playlistBtn = document.querySelector(".playlistbtn");
const playlistNameInput = document.querySelector("input");
const allPlaylistContainer = document.querySelector(".allplaylist");
const musicCardBox = document.getElementById("music-card-box");

let filteredSongs = [...songList];
let currentIndex = 0;
let playlists = {}; // { name: [songObj...] }
let selectedPlaylistName = null; // currently selected created playlist
let contextList = filteredSongs; // list used for prev/next nav (filtered or selected playlist)

(function initToggle() {
  const toggleBtn = document.getElementById("toggle");
  const toggleText = document.querySelector(".toggle-text");
  const toggleActive = document.querySelector(".toggle-active");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");

    if (toggleText) toggleText.textContent = isDark ? "Light" : "Dark";
    if (toggleActive)
      toggleActive.style.transform = isDark
        ? "translateX(50px)"
        : "translateX(0)";
    toggleBtn.style.backgroundColor = isDark ? "rgba(102, 126, 234, 0.5)" : "";
  });
})();

const genres = [...new Set(songList.map((s) => s.filterName))];
dropDown.innerHTML =
  `<option value="all">All</option>` +
  genres.map((g) => `<option value="${g}">${g}</option>`).join("");

// Render list of songs (simple song name list)
function renderSongs(list) {
  allSongContainer.innerHTML = "";
  list.forEach((song, index) => {
    const div = document.createElement("div");
    div.className = "song-item";
    div.textContent = song.songName.split("/").pop();
    div.addEventListener("click", () => {
      // pick song from this list; nav context becomes this list
      currentIndex = index;
      contextList = list;
      selectedPlaylistName = selectedPlaylistName; // keep selection (don't clear)
      displaySong(list[currentIndex], list);
      // no change to playlists here; render current playlist area to reflect current selection
      renderCurrentPlaylistArea();
    });
    allSongContainer.appendChild(div);
  });
}

function displaySong(song, navList = filteredSongs) {
  // Store current playback state
  const currentAudio = musicCardBox.querySelector("audio");
  let wasPlaying = false;
  let currentTime = 0;
  if (currentAudio) {
    wasPlaying = !currentAudio.paused;
    currentTime = currentAudio.currentTime;
  }

  musicCardBox.innerHTML = `
  <div class="music-card">
    <div class="album-wrapper" style="background-image:url('${song.Album}');">
      <div class="info-bar">
        <p class="song-title">${song.songName.split("/").pop()}</p>
        <p class="author-name">${song.authorName}</p>
      </div>
    </div>
    <audio src="${song.songName}" controls></audio>
    <div class="btnprevnext">
      <button class="prev">⏮️ Prev</button>
      <button class="next">⏭️ Next</button>
    </div>
    <button class="add-to-playlist">➕ Add to Playlist</button>
  </div>
  `;

  const audioEl = musicCardBox.querySelector("audio");
  
  // Restore playback state if it was playing
  audioEl.addEventListener("loadedmetadata", () => {
    if (wasPlaying) {
      audioEl.currentTime = Math.min(currentTime, audioEl.duration || currentTime);
      audioEl.play().catch(() => {});
    }
  });

  // navigation
  const nextBtn = musicCardBox.querySelector(".next");
  const prevBtn = musicCardBox.querySelector(".prev");
  nextBtn.onclick = () => {
    if (!navList || navList.length === 0) return;
    currentIndex = (currentIndex + 1) % navList.length;
    displaySong(navList[currentIndex], navList);
  };
  prevBtn.onclick = () => {
    if (!navList || navList.length === 0) return;
    currentIndex = (currentIndex - 1 + navList.length) % navList.length;
    displaySong(navList[currentIndex], navList);
  };

  // Add to playlist button: uses selectedPlaylistName; prevents duplicates
  const addBtn = musicCardBox.querySelector(".add-to-playlist");
  addBtn.onclick = () => {
    if (!selectedPlaylistName) {
      alert(
        "Please create or select a playlist first (enter name and press Create Playlist)."
      );
      return;
    }

    if (!playlists[selectedPlaylistName]) {
      playlists[selectedPlaylistName] = [];
    }

    const already = playlists[selectedPlaylistName].some(
      (s) => s.songName === song.songName
    );
    if (already) {
      alert(`"${song.songName}" already exists in "${selectedPlaylistName}"`);
      return;
    }

    playlists[selectedPlaylistName].push(song);
    contextList = playlists[selectedPlaylistName];
    renderPlaylists();
    renderCurrentPlaylistArea();
  };

  // Auto-play if it was playing before
  if (wasPlaying) {
    audioEl.play().catch(() => {});
  }
}

function renderCurrentPlaylistArea() {
  currentList.innerHTML = `<h3>Current Playlist</h3>`;
  if (!selectedPlaylistName) {
    const p = document.createElement("p");
    p.textContent = "No playlist selected";
    p.style.fontSize = "0.875rem";
    p.style.color = "#666";
    p.style.marginTop = "0.5rem";
    currentList.appendChild(p);
    return;
  }

  const title = document.createElement("p");
  title.textContent = selectedPlaylistName;
  title.style.margin = "0.5rem 0";
  title.style.fontWeight = "600";
  title.style.color = "#333";
  currentList.appendChild(title);

  const songs = playlists[selectedPlaylistName] || [];
  if (songs.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No songs in this playlist";
    p.style.fontSize = "0.875rem";
    p.style.color = "#666";
    currentList.appendChild(p);
    return;
  }

  const node = document.createElement("div");
  node.style.marginTop = "0.5rem";
  node.style.display = "flex";
  node.style.flexDirection = "column";
  node.style.gap = "0.375rem";

  node.innerHTML = songs
    .map(
      (s) =>
        `<div style="padding:0.5rem; background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%); border-radius:8px; font-size:0.8125rem; color:#333;">${s.songName.split("/").pop()}</div>`
    )
    .join("");
  currentList.appendChild(node);
}

function renderPlaylists() {
  allPlaylistContainer.innerHTML = `<h3>All Playlists</h3>`;
  const names = Object.keys(playlists);
  if (names.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No playlists created yet";
    p.style.fontSize = "0.875rem";
    p.style.color = "#666";
    p.style.marginTop = "0.5rem";
    allPlaylistContainer.appendChild(p);
    return;
  }

  names.forEach((name) => {
    const row = document.createElement("div");
    row.className = "playlist-row";

    const title = document.createElement("div");
    title.textContent = name;
    title.style.fontWeight = selectedPlaylistName === name ? "700" : "500";

    const meta = document.createElement("div");
    meta.style.fontSize = "12px";
    meta.style.opacity = "0.7";
    meta.textContent = `${playlists[name].length} song${playlists[name].length !== 1 ? "s" : ""}`;

    row.appendChild(title);
    row.appendChild(meta);

    row.onclick = () => {
      selectedPlaylistName = name;
      contextList = playlists[name];
      if (contextList.length > 0) {
        currentIndex = 0;
        displaySong(contextList[0], contextList);
      } else {
        renderCurrentPlaylistArea();
      }
      renderPlaylists();
      renderCurrentPlaylistArea();
    };

    allPlaylistContainer.appendChild(row);
  });
}

dropDown.addEventListener("change", () => {
  const value = dropDown.value;
  filteredSongs =
    value === "all"
      ? [...songList]
      : songList.filter((s) => s.filterName === value);
  currentIndex = 0;
  contextList = filteredSongs;
  selectedPlaylistName = selectedPlaylistName; // keep selection; but you may want to deselect: set to null to force create/select again

  renderSongs(filteredSongs);
  renderCurrentPlaylistArea();
  if (filteredSongs.length > 0) displaySong(filteredSongs[0], filteredSongs);
});

playlistBtn.addEventListener("click", () => {
  const name = playlistNameInput.value.trim();
  if (!name) return alert("Enter a playlist name");
  if (!playlists[name]) playlists[name] = [];
  selectedPlaylistName = name;
  contextList = playlists[name];
  renderPlaylists();
  renderCurrentPlaylistArea();
  playlistNameInput.value = "";
});

renderSongs(filteredSongs);
renderPlaylists();
renderCurrentPlaylistArea();
if (filteredSongs.length > 0) displaySong(filteredSongs[0], filteredSongs);
