// ── STATE ──
let tracks = JSON.parse(localStorage.getItem('bigtunes-tracks') || '[]');
let aotm = JSON.parse(localStorage.getItem('bigtunes-aotm') || 'null');
let votes = JSON.parse(localStorage.getItem('bigtunes-votes') || '{}');
let currentAudio = null;
let deleteTargetId = null;
let activeFilter = 'all';

const EMOJIS = ['🎸','🎹','🥁','🎺','🎷','🎻','🎤','🎧','🎵','🎶','🌟','🔥','💫','✨'];

function randomEmoji() { return EMOJIS[Math.floor(Math.random() * EMOJIS.length)]; }

function save() {
  localStorage.setItem('bigtunes-tracks', JSON.stringify(tracks));
  localStorage.setItem('bigtunes-aotm', JSON.stringify(aotm));
  localStorage.setItem('bigtunes-votes', JSON.stringify(votes));
}

// ── FILE HANDLING ──
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) {
    showToast('❌ Bestand is te groot! Maximaal 3MB toegestaan.', 'error');
    e.target.value = '';
    return;
  }
  document.getElementById('file-name-display').textContent = '✓ ' + file.name;
  document.getElementById('file-drop').classList.add('has-file');
}

// Drag & drop
const fileDrop = document.getElementById('file-drop');
fileDrop.addEventListener('dragover', e => { e.preventDefault(); fileDrop.classList.add('dragover'); });
fileDrop.addEventListener('dragleave', () => fileDrop.classList.remove('dragover'));
fileDrop.addEventListener('drop', e => {
  e.preventDefault();
  fileDrop.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && file.type === 'audio/mpeg') {
    const dt = new DataTransfer();
    dt.items.add(file);
    document.getElementById('f-mp3').files = dt.files;
    handleFileSelect({ target: { files: [file] } });
  } else {
    showToast('❌ Alleen MP3 bestanden worden ondersteund.', 'error');
  }
});

// ── UPLOAD HANDLER ──
function handleUpload(e) {
  e.preventDefault();
  const file = document.getElementById('f-mp3').files[0];
  if (!file) { showToast('⚠️ Selecteer een MP3 bestand!', 'error'); return; }

  const reader = new FileReader();
  reader.onload = function(ev) {
    const track = {
      id: Date.now().toString(),
      artist: document.getElementById('f-artist').value.trim(),
      title: document.getElementById('f-title').value.trim(),
      genre: document.getElementById('f-genre').value,
      bio: document.getElementById('f-bio').value.trim(),
      instagram: document.getElementById('f-instagram').value.trim(),
      tiktok: document.getElementById('f-tiktok').value.trim(),
      spotify: document.getElementById('f-spotify').value.trim(),
      audioData: ev.target.result,
      emoji: randomEmoji(),
      votes: 0,
      uploadedAt: new Date().toLocaleDateString('nl-NL')
    };

    tracks.unshift(track);
    save();
    renderAll();
    showToast('🎉 Track succesvol geüpload!', 'success');
    e.target.reset();
    document.getElementById('file-name-display').textContent = '';
    document.getElementById('file-drop').classList.remove('has-file');
    setTimeout(() => document.getElementById('tracks').scrollIntoView({ behavior: 'smooth' }), 300);
  };
  reader.readAsDataURL(file);
}

// ── VOTE ──
function vote(id) {
  if (votes[id]) {
    // Un-vote
    tracks.find(t => t.id === id).votes = Math.max(0, (tracks.find(t => t.id === id).votes || 0) - 1);
    delete votes[id];
    showToast('💔 Stem verwijderd', '');
  } else {
    tracks.find(t => t.id === id).votes = (tracks.find(t => t.id === id).votes || 0) + 1;
    votes[id] = true;
    showToast('❤️ Gestemd! Dank je.', 'success');
  }
  save();
  renderAll();
}

// ── AUDIO PLAYER ──
function togglePlay(id) {
  const audio = document.getElementById('audio-' + id);
  const btn = document.getElementById('play-btn-' + id);

  if (currentAudio && currentAudio !== audio) {
    currentAudio.pause();
    const prevId = currentAudio.dataset.trackId;
    const prevBtn = document.getElementById('play-btn-' + prevId);
    if (prevBtn) prevBtn.textContent = '▶';
  }

  if (audio.paused) {
    audio.play();
    btn.textContent = '⏸';
    currentAudio = audio;
    currentAudio.dataset.trackId = id;
  } else {
    audio.pause();
    btn.textContent = '▶';
  }
}

// ── RENDER TRACK CARD ──
function renderTrackCard(track) {
  const voted = votes[track.id];
  const voteCount = track.votes || 0;

  let socialLinks = '';
  if (track.instagram) socialLinks += `<a href="https://instagram.com/${track.instagram}" target="_blank" class="social-link" title="Instagram">📸</a>`;
  if (track.tiktok) socialLinks += `<a href="https://tiktok.com/@${track.tiktok}" target="_blank" class="social-link" title="TikTok">🎵</a>`;
  if (track.spotify) socialLinks += `<a href="https://open.spotify.com/artist/${track.spotify}" target="_blank" class="social-link" title="Spotify">💚</a>`;

  // Mini waveform bars
  const bars = Array.from({length: 20}, (_, i) => {
    const h = 20 + Math.floor(Math.random() * 80);
    return `<div class="mini-bar unplayed" style="height:${h}%"></div>`;
  }).join('');

  return `
    <div class="track-card" id="card-${track.id}">
      <div class="track-header">
        <div class="track-art">
          <div class="track-art-bg"></div>
          <span style="position:relative;z-index:1;font-size:1.4rem">${track.emoji}</span>
        </div>
        <div class="track-meta">
          <h4>${escHtml(track.title)}</h4>
          <p>${escHtml(track.artist)} · ${escHtml(track.uploadedAt)}</p>
        </div>
        <span class="genre-badge">${escHtml(track.genre)}</span>
      </div>

      <div class="track-player">
        <div class="mini-waveform">${bars}</div>
        <div class="player-controls">
          <button class="play-btn" id="play-btn-${track.id}" onclick="togglePlay('${track.id}')">▶</button>
          <div class="player-progress" onclick="seekAudio(event,'${track.id}')">
            <div class="player-fill" id="progress-${track.id}" style="width:0%"></div>
          </div>
          <span class="player-time" id="time-${track.id}">0:00</span>
        </div>
        <audio id="audio-${track.id}" src="${track.audioData}"
          ontimeupdate="updateProgress('${track.id}')"
          onended="audioEnded('${track.id}')"></audio>
      </div>

      ${track.bio ? `<div style="padding:0 20px 12px;font-size:0.82rem;color:var(--mid);font-style:italic;line-height:1.5">"${escHtml(track.bio)}"</div>` : ''}

      <div class="track-footer">
        <div class="track-links">${socialLinks}</div>
        <div class="vote-section">
          <button class="vote-btn ${voted ? 'voted' : ''}" onclick="vote('${track.id}')">
            ${voted ? '❤️' : '🤍'} Stem
          </button>
          <span class="vote-count">${voteCount} stem${voteCount !== 1 ? 'men' : ''}</span>
        </div>
      </div>
    </div>
  `;
}

function updateProgress(id) {
  const audio = document.getElementById('audio-' + id);
  if (!audio || audio.duration === 0) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  const el = document.getElementById('progress-' + id);
  const time = document.getElementById('time-' + id);
  if (el) el.style.width = pct + '%';
  if (time) time.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
}

function audioEnded(id) {
  const btn = document.getElementById('play-btn-' + id);
  if (btn) btn.textContent = '▶';
}

function seekAudio(e, id) {
  const audio = document.getElementById('audio-' + id);
  if (!audio || !audio.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  audio.currentTime = pct * audio.duration;
}

function formatTime(s) {
  if (isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

// ── RENDER ALL ──
function renderAll() {
  renderTracks();
  renderRanking();
  renderAotm();
  renderAdminTables();
  updateStats();
  updateFilters();
  renderPlaylist();
  renderQueueList();
  renderArrivalsBar();
}

function renderTracks() {
  const grid = document.getElementById('tracks-grid');
  let filtered = activeFilter === 'all' ? tracks : tracks.filter(t => t.genre === activeFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state"><div class="icon">🎶</div><p>${activeFilter === 'all' ? 'Nog geen tracks. Wees de eerste die uploadt!' : 'Geen tracks in dit genre.'}</p></div>`;
    return;
  }
  grid.innerHTML = filtered.map(renderTrackCard).join('');
}

function renderRanking() {
  const list = document.getElementById('ranking-list');
  const sorted = [...tracks].sort((a, b) => (b.votes || 0) - (a.votes || 0)).slice(0, 10);

  if (sorted.length === 0) {
    list.innerHTML = `<div class="empty-state" style="color:rgba(255,255,255,0.4)"><div class="icon">🏆</div><p>Upload tracks en stem om de ranking te vullen</p></div>`;
    return;
  }

  const maxVotes = sorted[0].votes || 1;
  const medals = ['gold','silver','bronze'];

  list.innerHTML = sorted.map((t, i) => {
    const pct = Math.max(5, ((t.votes || 0) / maxVotes) * 100);
    return `
      <div class="rank-item">
        <span class="rank-num ${medals[i] || ''}">#${i+1}</span>
        <div class="rank-art">${t.emoji}</div>
        <div class="rank-info">
          <h4>${escHtml(t.title)}</h4>
          <p>${escHtml(t.artist)} · ${escHtml(t.genre)}</p>
          <div class="rank-bar" style="width:${pct}%"></div>
        </div>
        <div class="rank-votes">❤️ ${t.votes || 0}</div>
      </div>
    `;
  }).join('');
}

function renderAotm() {
  const el = document.getElementById('aotm-display');
  if (!aotm) {
    el.innerHTML = `<div class="aotm-empty"><p style="color:var(--muted)">Selecteer de Artiest van de Maand via het admin panel.</p></div>`;
    return;
  }

  const artistTracks = tracks.filter(t => t.artist === aotm.artist);
  const totalVotes = artistTracks.reduce((s, t) => s + (t.votes || 0), 0);
  const topTrack = artistTracks.sort((a,b)=>(b.votes||0)-(a.votes||0))[0];

  let socialLinks = '';
  if (aotm.instagram) socialLinks += `<a href="https://instagram.com/${aotm.instagram}" target="_blank" class="btn btn-secondary" style="padding:8px 16px;font-size:0.8rem;text-decoration:none">📸 Instagram</a>`;
  if (aotm.tiktok) socialLinks += `<a href="https://tiktok.com/@${aotm.tiktok}" target="_blank" class="btn btn-secondary" style="padding:8px 16px;font-size:0.8rem;text-decoration:none">🎵 TikTok</a>`;
  if (aotm.spotify) socialLinks += `<a href="https://open.spotify.com/artist/${aotm.spotify}" target="_blank" class="btn btn-secondary" style="padding:8px 16px;font-size:0.8rem;text-decoration:none">💚 Spotify</a>`;

  const now = new Date();
  const maand = now.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });

  el.innerHTML = `
    <div class="aotm-card">
      <div class="aotm-avatar">
        <span class="aotm-crown">👑</span>
        ${aotm.emoji}
      </div>
      <div class="aotm-content">
        <p class="aotm-month">Artiest van de Maand · ${maand}</p>
        <h2 class="aotm-name">${escHtml(aotm.artist)}</h2>
        ${aotm.bio ? `<p class="aotm-bio">${escHtml(aotm.bio)}</p>` : ''}
        <div class="aotm-stats">
          <div class="aotm-stat"><span>${totalVotes}</span><small>Totale stemmen</small></div>
          <div class="aotm-stat"><span>${artistTracks.length}</span><small>Tracks</small></div>
          ${topTrack ? `<div class="aotm-stat"><span style="font-size:1rem">🏆</span><small>${escHtml(topTrack.title)}</small></div>` : ''}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${socialLinks}</div>
      </div>
    </div>
  `;
}

function renderAdminTables() {
  // Tracks table
  const tbody = document.getElementById('admin-tracks-body');
  if (!tbody) return;
  if (tracks.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:32px">Geen tracks</td></tr>';
  } else {
    tbody.innerHTML = tracks.map(t => `
      <tr>
        <td>${escHtml(t.artist)}</td>
        <td>${escHtml(t.title)}</td>
        <td><span style="padding:3px 10px;background:var(--blush);color:var(--coral);border-radius:50px;font-size:0.75rem">${escHtml(t.genre)}</span></td>
        <td>❤️ ${t.votes || 0}</td>
        <td><button class="del-btn" onclick="confirmDelete('${t.id}')">🗑 Verwijder</button></td>
      </tr>
    `).join('');
  }

  // AotM table
  const aotmBody = document.getElementById('admin-aotm-body');
  if (!aotmBody) return;
  // Group by artist
  const artistMap = {};
  tracks.forEach(t => {
    if (!artistMap[t.artist]) artistMap[t.artist] = { artist: t.artist, tracks: [], bio: t.bio, instagram: t.instagram, tiktok: t.tiktok, spotify: t.spotify, emoji: t.emoji };
    artistMap[t.artist].tracks.push(t);
  });
  const artists = Object.values(artistMap);
  if (artists.length === 0) {
    aotmBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:32px">Geen artiesten</td></tr>';
  } else {
    aotmBody.innerHTML = artists.map(a => {
      const totalVotes = a.tracks.reduce((s,t) => s+(t.votes||0),0);
      const top = a.tracks.sort((x,y)=>(y.votes||0)-(x.votes||0))[0];
      const isCurrent = aotm && aotm.artist === a.artist;
      return `
        <tr>
          <td>${escHtml(a.artist)}</td>
          <td>${escHtml(top?.title || '—')}</td>
          <td>❤️ ${totalVotes}</td>
          <td>
            <button class="aotm-select-btn ${isCurrent ? 'current' : ''}" onclick="setAotm('${escAttr(a.artist)}')">
              ${isCurrent ? '✓ Huidig' : '👑 Selecteer'}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Admin stats
  const statsEl = document.getElementById('admin-stats-grid');
  if (statsEl) {
    const totalVotes = tracks.reduce((s,t)=>s+(t.votes||0),0);
    statsEl.innerHTML = `
      <div class="admin-stat-card"><span class="num">${tracks.length}</span><small>Tracks</small></div>
      <div class="admin-stat-card"><span class="num">${Object.keys(votes).length}</span><small>Uitgebrachte stemmen</small></div>
      <div class="admin-stat-card"><span class="num">${new Set(tracks.map(t=>t.artist)).size}</span><small>Artiesten</small></div>
      <div class="admin-stat-card"><span class="num">${totalVotes}</span><small>Totale stemmen</small></div>
    `;
  }
}

function updateStats() {
  document.getElementById('stat-tracks').textContent = tracks.length;
  document.getElementById('stat-votes').textContent = tracks.reduce((s,t)=>s+(t.votes||0),0);
  document.getElementById('stat-artists').textContent = new Set(tracks.map(t=>t.artist)).size;
}

function updateFilters() {
  const genres = [...new Set(tracks.map(t => t.genre))];
  const container = document.getElementById('genre-filters');
  container.innerHTML = `<button class="btn btn-secondary" style="padding:8px 16px;font-size:0.8rem;${activeFilter==='all'?'background:var(--coral);color:white;border-color:var(--coral)':''}" onclick="filterTracks('all')">Alles</button>`;
  genres.forEach(g => {
    container.innerHTML += `<button class="btn btn-secondary" style="padding:8px 16px;font-size:0.8rem;${activeFilter===g?'background:var(--coral);color:white;border-color:var(--coral)':''}" onclick="filterTracks('${escAttr(g)}')">${escHtml(g)}</button>`;
  });
}

function filterTracks(genre) {
  activeFilter = genre;
  renderTracks();
  updateFilters();
}

// ── ADMIN ──
function checkAdmin() {
  const pw = document.getElementById('admin-pw').value;
  if (pw === 'bigtunes') {
    document.getElementById('admin-lock').style.display = 'none';
    document.getElementById('admin-panel').classList.add('visible');
    renderAdminTables();
    showToast('✓ Admin toegang verleend', 'success');
  } else {
    showToast('❌ Onjuist wachtwoord', 'error');
  }
}

function switchAdminTab(tab, el) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-content').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('admin-content-' + tab).classList.add('active');
}

function setAotm(artist) {
  const a = tracks.find(t => t.artist === artist);
  if (!a) return;
  aotm = { artist: a.artist, bio: a.bio, instagram: a.instagram, tiktok: a.tiktok, spotify: a.spotify, emoji: a.emoji };
  save();
  renderAll();
  showToast(`👑 ${artist} is Artiest van de Maand!`, 'success');
}

// ── DELETE ──
function confirmDelete(id) {
  deleteTargetId = id;
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('confirm-delete').onclick = () => {
    tracks = tracks.filter(t => t.id !== deleteTargetId);
    delete votes[deleteTargetId];
    if (aotm) {
      const remaining = tracks.filter(t => t.artist === aotm.artist);
      if (remaining.length === 0) aotm = null;
    }
    save();
    renderAll();
    closeModal();
    showToast('🗑 Track verwijderd', '');
  };
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  deleteTargetId = null;
}

document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

// ── TOAST ──
function showToast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + (type || '');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── UTILS ──
function escHtml(s) {
  if (!s) return '';
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function escAttr(s) {
  if (!s) return '';
  return s.replace(/'/g,"\\'");
}

// ── PLAYLIST STATE ──
let plCurrentIdx = 0;
let plAudio = new Audio();
let plIsPlaying = false;
let plWaveBars = [];

plAudio.addEventListener('timeupdate', () => {
  const pct = plAudio.duration ? (plAudio.currentTime / plAudio.duration) * 100 : 0;
  const fill = document.getElementById('np-fill');
  const cur = document.getElementById('np-cur');
  const dur = document.getElementById('np-dur');
  if (fill) fill.style.width = pct + '%';
  if (cur) cur.textContent = formatTime(plAudio.currentTime);
  if (dur) dur.textContent = formatTime(plAudio.duration);
  // Update waveform highlight
  if (plWaveBars.length) {
    const activeBar = Math.floor((plAudio.currentTime / (plAudio.duration || 1)) * plWaveBars.length);
    plWaveBars.forEach((b, i) => {
      b.className = 'np-bar ' + (i < activeBar ? 'np-played' : (i === activeBar ? 'np-active np-played' : 'np-unplayed'));
    });
  }
});

plAudio.addEventListener('ended', () => {
  plNext();
});

function plPlay(idx) {
  if (tracks.length === 0) return;
  if (idx < 0) idx = tracks.length - 1;
  if (idx >= tracks.length) idx = 0;
  plCurrentIdx = idx;
  const t = tracks[idx];
  plAudio.src = t.audioData;
  plAudio.play();
  plIsPlaying = true;
  renderPlaylist();
  renderQueueList();
}

function plToggle() {
  if (tracks.length === 0) return;
  if (plIsPlaying) {
    plAudio.pause();
    plIsPlaying = false;
  } else {
    if (!plAudio.src || plAudio.src === window.location.href) {
      plPlay(0);
      return;
    }
    plAudio.play();
    plIsPlaying = true;
  }
  renderPlaylist();
  renderQueueList();
}

function plNext() {
  plPlay((plCurrentIdx + 1) % Math.max(tracks.length, 1));
}

function plPrev() {
  if (plAudio.currentTime > 3) { plAudio.currentTime = 0; return; }
  plPlay((plCurrentIdx - 1 + tracks.length) % Math.max(tracks.length, 1));
}

function plSeek(e) {
  if (!plAudio.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  plAudio.currentTime = ((e.clientX - rect.left) / rect.width) * plAudio.duration;
}

function renderPlaylist() {
  const container = document.getElementById('np-content');
  if (!container) return;
  if (tracks.length === 0) {
    container.innerHTML = `<div class="np-empty"><div style="font-size:2.5rem;margin-bottom:12px">🎵</div>Upload een track om de playlist te starten</div>`;
    return;
  }
  const t = tracks[plCurrentIdx] || tracks[0];
  const btnIcon = plIsPlaying ? '⏸' : '▶';

  // Generate waveform bars html
  const barCount = 40;
  let barsHtml = '';
  for (let i = 0; i < barCount; i++) {
    const h = 15 + Math.floor(((Math.sin(i * 0.8) + Math.sin(i * 0.3) + 2) / 4) * 85);
    barsHtml += `<div class="np-bar np-unplayed" id="npbar-${i}" style="height:${h}%"></div>`;
  }

  container.innerHTML = `
    <div class="np-label"><div class="np-dot"></div>${plIsPlaying ? 'Nu Aan Het Spelen' : 'Gepauzeerd'}</div>
    <div class="np-track-info">
      <div class="np-art ${plIsPlaying ? 'spinning' : ''}" id="np-art">${t.emoji}</div>
      <div class="np-text">
        <h3>${escHtml(t.title)}</h3>
        <p>${escHtml(t.artist)}</p>
        <span class="np-genre">${escHtml(t.genre)}</span>
      </div>
    </div>
    <div class="np-waveform" id="np-waveform" onclick="plSeekWave(event)">${barsHtml}</div>
    <div class="np-controls">
      <button class="np-btn np-btn-skip" onclick="plPrev()" title="Vorige">⏮</button>
      <button class="np-btn np-btn-play" onclick="plToggle()" id="np-play-btn">${btnIcon}</button>
      <button class="np-btn np-btn-skip" onclick="plNext()" title="Volgende">⏭</button>
      <div class="np-progress-wrap">
        <div class="np-progress-bar" onclick="plSeek(event)">
          <div class="np-progress-fill" id="np-fill"></div>
        </div>
        <div class="np-times">
          <span id="np-cur">0:00</span>
          <span id="np-dur">--:--</span>
        </div>
      </div>
    </div>
  `;

  // Cache bar elements
  plWaveBars = [];
  for (let i = 0; i < barCount; i++) {
    const el = document.getElementById('npbar-' + i);
    if (el) plWaveBars.push(el);
  }
}

function plSeekWave(e) {
  if (!plAudio.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  plAudio.currentTime = ((e.clientX - rect.left) / rect.width) * plAudio.duration;
}

function renderQueueList() {
  const list = document.getElementById('queue-list');
  const countEl = document.getElementById('queue-count');
  if (!list) return;
  if (countEl) countEl.textContent = tracks.length + ' track' + (tracks.length !== 1 ? 's' : '');
  if (tracks.length === 0) {
    list.innerHTML = '<div class="queue-empty">Nog geen tracks in de wachtrij</div>';
    return;
  }
  list.innerHTML = tracks.map((t, i) => {
    const isActive = i === plCurrentIdx && (plIsPlaying || plAudio.src);
    const isNew = i === 0 && tracks.length > 0;
    let badge = '';
    if (isActive && plIsPlaying) badge = `<span class="queue-badge playing">▶ speelt</span>`;
    else if (isNew && !isActive) badge = `<span class="queue-badge new">Nieuw</span>`;
    return `
      <div class="queue-item ${isActive ? 'active' : ''}" onclick="plPlay(${i})">
        <span class="queue-num">${isActive && plIsPlaying ? '♪' : (i + 1)}</span>
        <div class="queue-art">${t.emoji}</div>
        <div class="queue-info">
          <h5>${escHtml(t.title)}</h5>
          <p>${escHtml(t.artist)} · ${escHtml(t.genre)}</p>
        </div>
        ${badge}
      </div>
    `;
  }).join('');

  // Scroll active item into view
  const activeEl = list.querySelector('.queue-item.active');
  if (activeEl) activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function renderArrivalsBar() {
  const bar = document.getElementById('arrivals-bar');
  const text = document.getElementById('arrivals-text');
  if (!bar || !text) return;
  if (tracks.length === 0) { bar.style.display = 'none'; return; }
  bar.style.display = 'flex';
  const recent = tracks.slice(0, 5);
  text.textContent = recent.map(t => `${t.emoji} ${t.title} — ${t.artist}`).join('   ✦   ') + '   ✦   ';
}

// ── INIT ──
renderAll();