(function initMusicPlayer() {

    const playlist = [
        {
            title: "Firasat",
            artist: "Marcell",
            src: "music/Firasat.mp3"
        },
        {
            title: "Tunggu aku di jakarta",
            artist: "Sheila on 7",
            src: "music/Jakarta.mp3"
        },
        {
            title: "Berdansalah, karir ini tak ada artinya",
            artist: "Hindia",
            src: "music/Berdansalah.mp3"
        },
        {
            title: "Wonderwall",
            artist: "Oasis",
            src: "music/Wonderwall.mp3"
        },
        {
            title: "Panasea",
            artist: "rumahsakit",
            src: "music/Panasea.mp3"
        },
        {
            title: "Everything You Are",
            artist: "Hindia",
            src: "music/everything u are.mp3"
        },
        {
            title: "What If I Call",
            artist: "Alex Christon",
            src: "music/What If I Call.mp3"
        },
        {
            title: "Teh Hijau",
            artist: "Tulus",
            src: "music/Teh Hijau.mp3"
        },
        {
            title: "Celengan Rindu",
            artist: "Fiersa Besari",
            src: "music/Celengan Rindu.mp3"
        }
    ];

    /* ── BUILD HTML WITH EXPANDED & MINIMIZED WIDGET ─────── */
    const playerHTML = `
    <div id="music-player" class="minimized" role="region" aria-label="Music Player">

        <!-- 1. Minimized Floating Widget -->
        <div class="player-mini-widget" id="playerMiniWidget" role="button" tabindex="0" title="Open Music Player" aria-label="Expand Music Player">
            <div class="mini-disc-ring paused" id="miniDisc">
                <i class='bx bxs-music mini-music-icon'></i>   
            </div>
        </div>

        <!-- 2. Expanded Card Body -->
        <div class="player-expanded-box" id="playerExpandedBox">
            <!-- Header bar -->
            <div class="player-header">
                <span class="player-header-dot"></span>
                <i class='bx bxs-music player-header-icon'></i>
                <span class="player-header-label">MUSIC PLAYER</span>
                <button class="player-minimize-btn" id="playerMinimizeBtn" aria-label="Minimize player" title="Minimize">
                    <i class='bx bx-chevron-down'></i>
                </button>
            </div>

            <!-- Main body -->
            <div class="player-body">
                <!-- Disc -->
                <div class="player-disc">
                    <div class="player-disc-ring paused" id="playerDisc"></div>
                </div>

                <!-- Track info -->
                <div class="player-info">
                    <div class="player-title" id="playerTitle">About You</div>
                    <div class="player-artist" id="playerArtist">The 1975</div>
                    <div class="player-waves" aria-hidden="true">
                        <span class="player-wave-bar"></span>
                        <span class="player-wave-bar"></span>
                        <span class="player-wave-bar"></span>
                        <span class="player-wave-bar"></span>
                        <span class="player-wave-bar"></span>
                    </div>
                    <div class="player-progress" id="playerProgressBar" title="Seek">
                        <div class="player-progress-fill" id="playerProgressFill"></div>
                    </div>
                    <div class="player-time" aria-label="Playback time">
                        <span id="playerCurrentTime">0:00</span>
                        <span>/</span>
                        <span id="playerDuration">0:00</span>
                    </div>
                </div>
            </div>

            <!-- Controls -->
            <div class="player-controls">
                <button class="player-btn player-btn-sm" id="playerPrev" aria-label="Previous track" title="Previous">
                    <i class='bx bx-skip-previous'></i>
                </button>
                <button class="player-btn" id="playerPlayPause" aria-label="Play / Pause" title="Play / Pause">
                    <i class='bx bx-play' id="playIcon"></i>
                </button>
                <button class="player-btn player-btn-sm" id="playerNext" aria-label="Next track" title="Next">
                    <i class='bx bx-skip-next'></i>
                </button>
            </div>
        </div>
    </div>`;

    function setupPlayer() {
        let player = document.getElementById('music-player');
        if (!player) {
            document.body.insertAdjacentHTML('beforeend', playerHTML);
            player = document.getElementById('music-player');
        }

        /* ── ELEMENTS ─────────────────────────────────────────── */
        const miniWidget    = document.getElementById('playerMiniWidget');
        const minimizeBtn   = document.getElementById('playerMinimizeBtn');
        const disc          = document.getElementById('playerDisc');
        const miniDisc      = document.getElementById('miniDisc');
        const titleEl       = document.getElementById('playerTitle');
        const artistEl      = document.getElementById('playerArtist');
        const playPauseBtn  = document.getElementById('playerPlayPause');
        const playIcon      = document.getElementById('playIcon');
        const prevBtn       = document.getElementById('playerPrev');
        const nextBtn       = document.getElementById('playerNext');
        const progressFill  = document.getElementById('playerProgressFill');
        const progressBar   = document.getElementById('playerProgressBar');
        const currentTimeEl = document.getElementById('playerCurrentTime');
        const durationEl    = document.getElementById('playerDuration');
        const navMusicBtn   = document.getElementById('navMusicBtn');
        const navMusicIcon  = document.getElementById('navMusicIcon');

        /* ── MINIMIZE / EXPAND TOGGLE ─────────────────────────── */
        if (minimizeBtn && player) {
            minimizeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                player.classList.add('minimized');
            });
        }

        if (miniWidget && player) {
            miniWidget.addEventListener('click', () => {
                player.classList.remove('minimized');
            });
            miniWidget.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    player.classList.remove('minimized');
                }
            });
        }

        /* ── AUDIO STATE ──────────────────────────────────────── */
        let currentIndex = 0;
        let isPlaying    = false;
        const audio      = document.getElementById('musicAudio') || new Audio();
        audio.volume     = 0.55;
        audio.preload    = 'metadata';

        function formatTime(seconds) {
            if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
            return `${minutes}:${remainingSeconds}`;
        }

        function updateTimeDisplay() {
            if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
            if (durationEl) durationEl.textContent = formatTime(audio.duration);
        }

        /* ── PLAYING / PAUSED STATES ──────────────────────────── */
        function setPlaying() {
            isPlaying = true;
            if (player) player.classList.add('playing');
            if (disc) {
                disc.classList.remove('paused');
                disc.classList.add('spinning');
            }
            if (miniDisc) {
                miniDisc.classList.remove('paused');
                miniDisc.classList.add('spinning');
            }
            if (playIcon) playIcon.className = 'bx bx-pause';
            if (playPauseBtn) {
                playPauseBtn.setAttribute('title', 'Pause music track');
                playPauseBtn.setAttribute('aria-label', 'Pause music track');
            }
            if (navMusicBtn) {
                navMusicBtn.classList.add('playing');
                navMusicBtn.setAttribute('title', 'Pause Music');
                navMusicBtn.setAttribute('aria-label', 'Pause Music');
            }
            if (navMusicIcon) {
                navMusicIcon.className = 'bx bxs-music';
            }
        }

        function setPaused() {
            isPlaying = false;
            if (player) player.classList.remove('playing');
            if (disc) {
                disc.classList.remove('spinning');
                disc.classList.add('paused');
            }
            if (miniDisc) {
                miniDisc.classList.remove('spinning');
                miniDisc.classList.add('paused');
            }
            if (playIcon) playIcon.className = 'bx bx-play';
            if (playPauseBtn) {
                playPauseBtn.setAttribute('title', 'Play music track');
                playPauseBtn.setAttribute('aria-label', 'Play music track');
            }
            if (navMusicBtn) {
                navMusicBtn.classList.remove('playing');
                navMusicBtn.setAttribute('title', 'Play Music');
                navMusicBtn.setAttribute('aria-label', 'Play Music');
            }
            if (navMusicIcon) {
                navMusicIcon.className = 'bx bx-music';
            }
        }

        /* ── TOGGLE PLAY / PAUSE HELPER ───────────────────────── */
        function togglePlayPause() {
            if (isPlaying) {
                audio.pause();
            } else {
                audio.play().then(setPlaying).catch((err) => {
                    console.warn("Playback failed:", err);
                    setPaused();
                });
            }
        }

        /* ── LOAD TRACK ───────────────────────────────────────── */
        function loadTrack(index, autoPlay) {
            currentIndex = (index + playlist.length) % playlist.length;
            const track  = playlist[currentIndex];
            audio.src    = track.src;
            audio.load();

            if (titleEl)  titleEl.textContent  = track.title;
            if (artistEl) artistEl.textContent = track.artist;
            if (progressFill) progressFill.style.width = '0%';
            if (currentTimeEl) currentTimeEl.textContent = '0:00';
            if (durationEl) durationEl.textContent = '0:00';

            if (autoPlay) {
                audio.play().then(setPlaying).catch((err) => {
                    console.warn("Audio playback prevented:", err);
                    setPaused();
                });
            } else {
                setPaused();
            }
        }

        /* ── AUDIO EVENT LISTENERS ────────────────────────────── */
        audio.addEventListener('play', setPlaying);
        audio.addEventListener('pause', setPaused);
        audio.addEventListener('loadedmetadata', updateTimeDisplay);

        /* Auto next when song ends */
        audio.addEventListener('ended', () => {
            loadTrack(currentIndex + 1, true);
        });

        /* Progress update */
        audio.addEventListener('timeupdate', () => {
            if (!audio.duration || isNaN(audio.duration) || !progressFill) return;
            progressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
            updateTimeDisplay();
        });

        /* ── CONTROLS ─────────────────────────────────────────── */
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                togglePlayPause();
            });
        }

        if (navMusicBtn) {
            navMusicBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                togglePlayPause();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                loadTrack(currentIndex - 1, isPlaying);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                loadTrack(currentIndex + 1, isPlaying);
            });
        }

        /* Seek on progress bar click */
        if (progressBar) {
            progressBar.addEventListener('click', (e) => {
                if (!audio.duration || isNaN(audio.duration)) return;
                const rect = progressBar.getBoundingClientRect();
                const clickPosition = (e.clientX - rect.left) / rect.width;
                audio.currentTime = Math.max(0, Math.min(1, clickPosition)) * audio.duration;
            });
        }

        /* ── INIT (Load first track without autoplay) ─────────── */
        loadTrack(0, false);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupPlayer);
    } else {
        setupPlayer();
    }

})();
