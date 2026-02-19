/*
  Pairs — Greek Memory Match
  =========================
  Built with ONLY HTML/CSS/JS (no frameworks).

  This file includes clear comments for:
  - Grid generation + deck creation
  - Core game logic (flips, matching, end conditions)
  - Turn handling (2–4 players)
  - Scoring rules (eLitmus spec)

  Scoring logic (FOR eLitmus)
  - Each player starts with 100 points
  - Every wrong match deducts 4 points (from CURRENT player)
  - Correct match does not change score
  - Game ends when:
      a) all cards are matched -> "You Won!"
      b) any player reaches 0 -> "Game Over"
*/

(() => {
  "use strict";

  // ------------------------------------------------------------
  // Live-tweakable config (useful in interviews)
  // ------------------------------------------------------------
  // You can change these in DevTools console without editing code:
  //   MemoryMatchConfig.STARTING_POINTS = 120
  //   MemoryMatchConfig.WRONG_MATCH_PENALTY = 6
  // then press "Restart Game".
  window.MemoryMatchConfig = window.MemoryMatchConfig || {
    STARTING_POINTS: 100,
    WRONG_MATCH_PENALTY: 4,
  };

  // ------------------------------------------------------------
  // Greek symbols
  // ------------------------------------------------------------
  // We need up to 32 pairs for an 8×8 grid.
  // Provide a large unique list so each symbol appears exactly twice.
  const GREEK_SYMBOLS = [
    // lowercase (24)
    "α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ",
    "ν", "ξ", "ο", "π", "ρ", "σ", "τ", "υ", "φ", "χ", "ψ", "ω",
    // uppercase (24)
    "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ", "Ι", "Κ", "Λ", "Μ",
    "Ν", "Ξ", "Ο", "Π", "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω",
  ];

  const MODE_LABELS = {
    solo: "Solo",
    anybody: "Anybody",
    friend: "Friend",
    local: "Local",
  };

  // ------------------------------------------------------------
  // DOM
  // ------------------------------------------------------------
  const viewHome = document.getElementById("viewHome");
  const viewSettings = document.getElementById("viewSettings");
  const viewGame = document.getElementById("viewGame");

  const navBackBtn = document.getElementById("navBackBtn");
  const customGameBtn = document.getElementById("customGameBtn");
  const homeMoreOptionsBtn = document.getElementById("homeMoreOptionsBtn");

  const settingsTitle = document.getElementById("settingsTitle");
  const settingsSubtitle = document.getElementById("settingsSubtitle");

  const gridSizeGroup = document.getElementById("gridSizeGroup");
  const playersGroup = document.getElementById("playersGroup");
  const visibilityGroup = document.getElementById("visibilityGroup");
  const startGameBtn = document.getElementById("startGameBtn");
  const settingsHomeBtn = document.getElementById("settingsHomeBtn");

  const friendLinkBox = document.getElementById("friendLinkBox");
  const shareLinkInput = document.getElementById("shareLinkInput");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const shareLinkHint = document.getElementById("shareLinkHint");

  const anybodyBox = document.getElementById("anybodyBox");
  const anybodyStatus = document.getElementById("anybodyStatus");

  const modeChip = document.getElementById("modeChip");
  const gridChip = document.getElementById("gridChip");
  const visChip = document.getElementById("visChip");

  const restartBtn = document.getElementById("restartBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");

  const scoreList = document.getElementById("scoreList");
  const gridEl = document.getElementById("grid");

  const toastEl = document.getElementById("toast");

  const modalEl = document.getElementById("modal");
  const modalTitleEl = document.getElementById("modalTitle");
  const modalMessageEl = document.getElementById("modalMessage");
  const modalRestartBtn = document.getElementById("modalRestartBtn");
  const modalHomeBtn = document.getElementById("modalHomeBtn");

  // ------------------------------------------------------------
  // App state (simple SPA)
  // ------------------------------------------------------------
  const app = {
    view: "home", // home | settings | game
    mode: "solo", // solo | anybody | friend | local
    gridSize: 4, // 4 | 6 | 8
    players: 1, // 1..4
    visibility: "public", // public | private
    room: null, // used for friend link
  };

  // ------------------------------------------------------------
  // Game state (changes per match)
  // ------------------------------------------------------------
  const game = {
    deck: [], // array of { symbol, matched }
    flipped: [], // indices of flipped (max 2)
    busy: false, // locks input while resolving
    matchedPairs: 0,
    totalPairs: 0,
    currentPlayer: 0, // 0-based index
    scores: [],
  };

  let toastTimerId = null;
  let anybodyTimerId = null;

  // ------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------
  /** Fisher–Yates shuffle */
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function clampInt(value, min, max) {
    return Math.max(min, Math.min(max, value | 0));
  }

  function randomId(length = 6) {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
    let out = "";
    for (let i = 0; i < length; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  }

  function setView(nextView) {
    app.view = nextView;
    viewHome.hidden = nextView !== "home";
    viewSettings.hidden = nextView !== "settings";
    viewGame.hidden = nextView !== "game";

    // Header back button is shown on settings/game
    navBackBtn.hidden = nextView === "home";
  }

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-open");
    if (toastTimerId) window.clearTimeout(toastTimerId);
    toastTimerId = window.setTimeout(() => {
      toastEl.classList.remove("is-open");
    }, 1600);
  }

  function openModal(title, message) {
    modalTitleEl.textContent = title;
    modalMessageEl.textContent = message;
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    modalRestartBtn.focus();
  }

  function closeModal() {
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
  }

  // ------------------------------------------------------------
  // Settings UI helpers (segmented "radio" groups)
  // ------------------------------------------------------------
  function setSegValue(groupEl, value) {
    if (!groupEl) return;
    const buttons = Array.from(groupEl.querySelectorAll("[role=radio]"));
    buttons.forEach((btn) => {
      const isSelected = String(btn.dataset.value) === String(value);
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function getSegValue(groupEl, fallback) {
    if (!groupEl) return fallback;
    const selected = groupEl.querySelector('[role=radio][aria-checked="true"]');
    return selected ? selected.dataset.value : fallback;
  }

  function wireSegGroup(groupEl, onChange) {
    if (!groupEl) return;
    groupEl.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const btn = target.closest("[role=radio]");
      if (!(btn instanceof HTMLElement)) return;
      const value = btn.dataset.value;
      if (value == null) return;
      setSegValue(groupEl, value);
      onChange(value);
    });
  }

  // ------------------------------------------------------------
  // Mode handling + settings rendering
  // ------------------------------------------------------------
  function applyModeDefaults(mode) {
    app.mode = mode;

    // Defaults per mode (can be adjusted in settings)
    if (mode === "solo") {
      app.players = 1;
    } else if (mode === "anybody") {
      app.players = 2;
      app.visibility = "public";
    } else if (mode === "friend") {
      app.players = 2;
      app.visibility = "private";
      app.room = app.room || randomId(8);
    } else if (mode === "local") {
      app.players = 2;
    }
  }

  function renderSettings() {
    // Title/subtitle
    const label = MODE_LABELS[app.mode] || "Custom";
    settingsTitle.textContent = app.mode === "solo" ? "Solo game" : `${label} game`;

    if (app.mode === "anybody") {
      settingsSubtitle.textContent = "Pick your options. Matchmaking is UI-only in this demo.";
    } else if (app.mode === "friend") {
      settingsSubtitle.textContent = "Pick your options, then share a link.";
    } else if (app.mode === "local") {
      settingsSubtitle.textContent = "Play turn-by-turn on the same device.";
    } else {
      settingsSubtitle.textContent = "Choose your grid and player count, then start.";
    }

    // Sync segmented controls to state
    setSegValue(gridSizeGroup, app.gridSize);
    setSegValue(playersGroup, app.players);
    setSegValue(visibilityGroup, app.visibility);

    // Friend link box
    const showFriend = app.mode === "friend";
    friendLinkBox.hidden = !showFriend;
    if (showFriend) {
      app.room = app.room || randomId(8);
      const link = buildShareLink();
      shareLinkInput.value = link;
      shareLinkHint.textContent = `Room: ${app.room}. Anyone with this link will see the same settings.`;
    }

    // Anybody matchmaking (UI only)
    const showAnybody = app.mode === "anybody";
    anybodyBox.hidden = !showAnybody;
    if (showAnybody) {
      anybodyStatus.textContent = "Searching for a random player… (demo)";
      if (anybodyTimerId) window.clearTimeout(anybodyTimerId);
      anybodyTimerId = window.setTimeout(() => {
        anybodyStatus.textContent = "Found a player! (demo) Start the game to play locally.";
      }, 1200);
    }
  }

  function buildShareLink() {
    // Works on GitHub Pages/Netlify AND local file opening.
    const baseUrl = window.location.href.split("#")[0].split("?")[0];
    app.room = app.room || randomId(8);
    const params = new URLSearchParams();
    params.set("mode", "friend");
    params.set("grid", String(app.gridSize));
    params.set("players", String(app.players));
    params.set("vis", String(app.visibility));
    params.set("room", String(app.room));
    return `${baseUrl}?${params.toString()}`;
  }

  // ------------------------------------------------------------
  // Grid generation + deck creation
  // ------------------------------------------------------------
  function buildDeckForGrid(gridSize) {
    const cardCount = gridSize * gridSize;
    const pairsNeeded = cardCount / 2;

    if (pairsNeeded > GREEK_SYMBOLS.length) {
      // This shouldn't happen with our symbol list, but keep it safe.
      throw new Error("Not enough unique Greek symbols for this grid size.");
    }

    // Each symbol appears exactly twice.
    const chosen = shuffle([...GREEK_SYMBOLS]).slice(0, pairsNeeded);
    const symbolsDoubled = chosen.flatMap((s) => [s, s]);
    shuffle(symbolsDoubled);

    return {
      deck: symbolsDoubled.map((symbol) => ({ symbol, matched: false })),
      pairsNeeded,
    };
  }

  function renderGrid() {
    gridEl.style.setProperty("--cols", String(app.gridSize));
    gridEl.innerHTML = "";

    game.deck.forEach((card, index) => {
      const cell = document.createElement("div");
      cell.className = "mem-card";
      cell.setAttribute("role", "gridcell");

      const btn = document.createElement("button");
      btn.className = "mem-card__btn";
      btn.type = "button";
      btn.setAttribute("aria-label", "Face-down card");
      btn.dataset.index = String(index);

      const inner = document.createElement("div");
      inner.className = "mem-card__inner";

      const front = document.createElement("div");
      front.className = "mem-face mem-face--front";
      front.setAttribute("aria-hidden", "true");

      const back = document.createElement("div");
      back.className = "mem-face mem-face--back";

      const symbol = document.createElement("div");
      symbol.className = "mem-symbol";
      symbol.textContent = card.symbol;

      back.appendChild(symbol);
      inner.appendChild(front);
      inner.appendChild(back);
      btn.appendChild(inner);
      cell.appendChild(btn);

      btn.addEventListener("click", () => onCardClick(index));
      gridEl.appendChild(cell);
    });
  }

  // ------------------------------------------------------------
  // Turn handling + scoring
  // ------------------------------------------------------------
  function initScores(playerCount) {
    const start = Number(window.MemoryMatchConfig.STARTING_POINTS) || 100;
    game.scores = Array.from({ length: playerCount }, () => start);
  }

  function renderScores() {
    scoreList.innerHTML = "";
    for (let i = 0; i < app.players; i++) {
      const row = document.createElement("div");
      row.className = "score-item" + (i === game.currentPlayer ? " is-active" : "");

      const name = document.createElement("div");
      name.className = "score-item__name";
      name.textContent = `Player ${i + 1}`;

      const value = document.createElement("div");
      value.className = "score-item__value";
      value.textContent = String(game.scores[i]);

      row.appendChild(name);
      row.appendChild(value);
      scoreList.appendChild(row);
    }
  }

  function setCurrentPlayer(nextIndex) {
    game.currentPlayer = nextIndex;
    renderScores();
  }

  function deductWrongMatch() {
    const penalty = Number(window.MemoryMatchConfig.WRONG_MATCH_PENALTY) || 4;
    game.scores[game.currentPlayer] = Math.max(0, game.scores[game.currentPlayer] - penalty);
    renderScores();
  }

  function anyPlayerZero() {
    return game.scores.some((s) => s <= 0);
  }

  // ------------------------------------------------------------
  // Core game logic
  // ------------------------------------------------------------
  function flipIndex(index) {
    const cell = gridEl.children[index];
    if (!(cell instanceof HTMLElement)) return;
    cell.classList.add("is-flipped");
    const btn = cell.querySelector("button");
    if (btn) btn.setAttribute("aria-label", `Revealed card: ${game.deck[index].symbol}`);
  }

  function unflipIndex(index) {
    const cell = gridEl.children[index];
    if (!(cell instanceof HTMLElement)) return;
    cell.classList.remove("is-flipped");
    const btn = cell.querySelector("button");
    if (btn) btn.setAttribute("aria-label", "Face-down card");
  }

  function markMatchedIndices(a, b) {
    game.deck[a].matched = true;
    game.deck[b].matched = true;
    const cellA = gridEl.children[a];
    const cellB = gridEl.children[b];
    if (cellA instanceof HTMLElement) {
      cellA.classList.add("is-matched");
      const btn = cellA.querySelector("button");
      if (btn instanceof HTMLButtonElement) btn.disabled = true;
    }
    if (cellB instanceof HTMLElement) {
      cellB.classList.add("is-matched");
      const btn = cellB.querySelector("button");
      if (btn instanceof HTMLButtonElement) btn.disabled = true;
    }
    game.matchedPairs += 1;
  }

  function endGameIfNeeded() {
    // a) All pairs matched
    if (game.matchedPairs >= game.totalPairs) {
      openModal("You Won!", "All pairs matched. Want to play again?");
      return true;
    }

    // b) Any player hits 0
    if (anyPlayerZero()) {
      openModal("Game Over", "A player reached 0 points. Try again!");
      return true;
    }

    return false;
  }

  function onCardClick(index) {
    // Enforce: only 2 cards can be flipped at a time.
    if (game.busy) return;
    if (game.deck[index].matched) return;
    if (game.flipped.includes(index)) return;
    if (game.flipped.length >= 2) return;

    flipIndex(index);
    game.flipped.push(index);

    if (game.flipped.length !== 2) return;

    // Resolve pair
    game.busy = true;
    const [a, b] = game.flipped;

    // Small delay so user sees second card flip
    window.setTimeout(() => {
      const isMatch = game.deck[a].symbol === game.deck[b].symbol;

      if (isMatch) {
        // Correct match: score unchanged, current player continues.
        markMatchedIndices(a, b);
        game.flipped = [];
        game.busy = false;
        endGameIfNeeded();
        return;
      }

      // Wrong match: deduct points, then switch turns.
      deductWrongMatch();

      // Show mismatch briefly, then flip back.
      window.setTimeout(() => {
        unflipIndex(a);
        unflipIndex(b);

        // Turn handling: switch after wrong match (2–4 players)
        const next = (game.currentPlayer + 1) % app.players;
        setCurrentPlayer(next);

        game.flipped = [];
        game.busy = false;
        endGameIfNeeded();
      }, 520);
    }, 220);
  }

  // ------------------------------------------------------------
  // Start / Restart
  // ------------------------------------------------------------
  function startGame() {
    closeModal();

    // Normalize settings
    app.gridSize = clampInt(Number(app.gridSize), 4, 8);
    if (![4, 6, 8].includes(app.gridSize)) app.gridSize = 4;
    app.players = clampInt(Number(app.players), 1, 4);
    app.visibility = app.visibility === "private" ? "private" : "public";

    // Update chips
    modeChip.textContent = MODE_LABELS[app.mode] || "Custom";
    gridChip.textContent = `${app.gridSize} × ${app.gridSize}`;
    visChip.textContent = app.visibility === "private" ? "Private" : "Public";

    // Build deck + reset state
    const { deck, pairsNeeded } = buildDeckForGrid(app.gridSize);
    game.deck = deck;
    game.totalPairs = pairsNeeded;
    game.matchedPairs = 0;
    game.flipped = [];
    game.busy = false;
    game.currentPlayer = 0;
    initScores(app.players);

    renderScores();
    renderGrid();
    setView("game");
  }

  function goHome() {
    closeModal();
    setView("home");

    // Clean URL parameters (nice for sharing/demo)
    const baseUrl = window.location.href.split("#")[0].split("?")[0];
    window.history.replaceState({}, "", baseUrl);
  }

  function goSettings() {
    closeModal();
    setView("settings");
    renderSettings();
  }

  // ------------------------------------------------------------
  // URL params (shareable friend links)
  // ------------------------------------------------------------
  function applyFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const grid = params.get("grid");
    const players = params.get("players");
    const vis = params.get("vis");
    const room = params.get("room");

    if (mode && ["solo", "anybody", "friend", "local"].includes(mode)) {
      app.mode = mode;
    }
    if (grid && ["4", "6", "8"].includes(grid)) {
      app.gridSize = Number(grid);
    }
    if (players && ["1", "2", "3", "4"].includes(players)) {
      app.players = Number(players);
    }
    if (vis && ["public", "private"].includes(vis)) {
      app.visibility = vis;
    }
    if (room) {
      app.room = room;
    }

    // If a mode is supplied, land on settings so user can start.
    if (mode) {
      goSettings();
    }
  }

  // ------------------------------------------------------------
  // Events
  // ------------------------------------------------------------
  // Home mode cards
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-mode");
      if (!mode) return;
      applyModeDefaults(mode);

      // Some gentle defaults
      if (mode === "solo") app.gridSize = 4;
      if (mode === "anybody") app.gridSize = 4;
      if (mode === "friend") app.gridSize = 4;
      if (mode === "local") app.gridSize = 4;

      goSettings();
    });
  });

  // "More options" and header "Custom game" go to settings (no special mode)
  function openCustomGame() {
    // Keep current mode but allow custom edits.
    if (!app.mode) app.mode = "solo";
    goSettings();
  }

  customGameBtn.addEventListener("click", openCustomGame);
  homeMoreOptionsBtn.addEventListener("click", openCustomGame);

  // Segmented controls
  wireSegGroup(gridSizeGroup, (value) => {
    app.gridSize = Number(value);
    if (app.mode === "friend") {
      shareLinkInput.value = buildShareLink();
    }
  });

  wireSegGroup(playersGroup, (value) => {
    app.players = Number(value);
    if (app.mode === "solo") {
      // If solo, force players to 1.
      app.players = 1;
      setSegValue(playersGroup, 1);
      toast("Solo mode uses 1 player");
    }
    if (app.mode === "friend") {
      // Friend mode is designed as 2-player; allow 2–4 anyway but keep a hint.
      shareLinkInput.value = buildShareLink();
    }
  });

  wireSegGroup(visibilityGroup, (value) => {
    app.visibility = value === "private" ? "private" : "public";
    if (app.mode === "friend") {
      shareLinkInput.value = buildShareLink();
    }
  });

  startGameBtn.addEventListener("click", () => {
    // Read final values from UI (in case user used keyboard to set aria-checked)
    app.gridSize = Number(getSegValue(gridSizeGroup, app.gridSize));
    app.players = Number(getSegValue(playersGroup, app.players));
    app.visibility = String(getSegValue(visibilityGroup, app.visibility));

    // If solo, enforce player count
    if (app.mode === "solo") app.players = 1;
    startGame();
  });

  settingsHomeBtn.addEventListener("click", goHome);

  restartBtn.addEventListener("click", startGame);
  backHomeBtn.addEventListener("click", goHome);

  navBackBtn.addEventListener("click", () => {
    if (app.view === "settings") {
      goHome();
      return;
    }
    if (app.view === "game") {
      goSettings();
    }
  });

  copyLinkBtn.addEventListener("click", async () => {
    const text = shareLinkInput.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast("Link copied");
    } catch {
      // Fallback for older browsers
      shareLinkInput.focus();
      shareLinkInput.select();
      document.execCommand("copy");
      toast("Link copied");
    }
  });

  modalRestartBtn.addEventListener("click", startGame);
  modalHomeBtn.addEventListener("click", goHome);

  modalEl.addEventListener("click", (e) => {
    const target = e.target;
    if (target && target.dataset && target.dataset.close === "true") {
      closeModal();
    }
  });

  // ------------------------------------------------------------
  // Initial start
  // ------------------------------------------------------------
  setView("home");
  renderSettings();
  applyFromUrl();
})();
