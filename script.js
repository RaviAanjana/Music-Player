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
        ? "translateX(40px)"
        : "translateX(0)";
    toggleBtn.style.backgroundColor = isDark ? "blue" : "";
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
    div.textContent = song.songName;
    div.style.margin = "10px";
    div.style.backgroundColor = "rgba(19, 165, 238, 1)";
    div.style.color = "white";
    div.style.padding = "10px";
    div.addEventListener("mouseenter", () => {
      div.style.backgroundColor = "";
    });
    div.addEventListener("mouseleave", () => {
      div.style.backgroundColor = "rgba(19, 165, 238, 1)";
    });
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
  musicCardBox.innerHTML = `
  <div class="music-card" style="width:60%; margin:20px auto; padding:1rem; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; gap:1rem;">
    <div class="album-wrapper" style="background-image:url('${song.Album}'); background-size:cover; background-repeat:no-repeat; background-position:center; width:100%; aspect-ratio:1/1; border-radius:12px; overflow:hidden; position:relative;">
      <div class="info-bar" style="position:absolute; bottom:0; width:100%; background:rgba(0,0,0,0.6); color:white; padding:0.5rem; text-align:center;">
        <p class="song-title" style="margin:0;">${song.songName}</p>
        <p class="author-name" style="margin:0;">${song.authorName}</p>
      </div>
    </div>
    <audio src="${song.songName}" controls style="width:100%;"></audio>
    <div class="btnprevnext" style="display:flex; justify-content:center; gap:1rem; width:100%;">
      <button class="prev">⏮️ Prev</button>
      <button class="next">⏭️ Next</button>
    </div>
    <button class="add-to-playlist" style="margin:0 auto; padding:0.5rem 1rem;">➕ Add to Playlist</button>
  </div>
  `;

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
}

function renderCurrentPlaylistArea() {
  currentList.innerHTML = `<h2>Current PlayList</h2>`;
  if (!selectedPlaylistName) {
    const p = document.createElement("p");

    currentList.appendChild(p);
    return;
  }

  const title = document.createElement("h3");
  title.style.margin = "8px 0";
  currentList.appendChild(title);

  const songs = playlists[selectedPlaylistName] || [];
  if (songs.length === 0) {
    const p = document.createElement("p");

    currentList.appendChild(p);
    return;
  }

  const node = document.createElement("div");
  node.style.marginTop = "6px";

  node.innerHTML = songs
    .map(
      (s, i) =>
        `<p style="margin:5px; padding:5px; background-color: rgba(19,165,238,1);">${s.songName}</p>`
    )
    .join("");
  currentList.appendChild(node);
}

function renderPlaylists() {
  allPlaylistContainer.innerHTML = `<h2>All PlayLists</h2>`;
  const names = Object.keys(playlists);
  if (names.length === 0) {
    const p = document.createElement("p");
    allPlaylistContainer.appendChild(p);
    return;
  }

  names.forEach((name) => {
    const row = document.createElement("div");
    row.className = "playlist-row";
    row.style.cursor = "pointer";
    row.style.padding = "8px";
    row.style.borderBottom = "1px solid #ddd";
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.style.padding = "5px";
    row.style.margin = "5px";
    row.style.backgroundColor = "rgba(19, 165, 238, 1)";

    const title = document.createElement("div");
    title.textContent = name;
    title.style.fontWeight = selectedPlaylistName === name ? "700" : "500";

    const meta = document.createElement("div");
    meta.style.fontSize = "12px";
    meta.style.color = "#555";
    meta.textContent = `${playlists[name].length} songs`;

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
