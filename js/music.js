
const $ = id => document.getElementById(id);

const topShelf = $("topShelf");
const bottomShelf = $("bottomShelf");

const musicModal = $("musicModal");
const scoreModal = $("scoreModal");

const playerStage = $("playerStage");
const albumDisplay = $("albumDisplay");

const recordCarrier = $("recordCarrier");
const vinyl = $("vinyl");
const tonearm = $("tonearm");

const audio = $("audioPlayer");

const playButton = $("playButton");
const seekBar = $("seekBar");

const humanButton = $("humanButton");
const aiButton = $("aiButton");

const answerResult = $("answerResult");

const answers = {};

const total = musicWorks.length;

let currentIndex = 0;
let isAnimating = false;
let isPlaying = false;

let demoMode = false;
let demoTime = 0;
let demoTimer = null;
let demoStartedAt = 0;

let playbackToken = 0;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const wait = ms =>
  new Promise(resolve =>
    setTimeout(resolve, reducedMotion ? 0 : ms)
  );

function formatNumber(number) {
  return String(number).padStart(2, "0");
}

function formatTime(seconds) {

  seconds = Math.max(0, Math.floor(seconds || 0));

  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

/* CREATE ALBUMS */

function createAlbums() {

  topShelf.innerHTML = "";
  bottomShelf.innerHTML = "";

  musicWorks.forEach((work, index) => {

    const button = document.createElement("button");

    button.className = "shelf-record";
    button.dataset.id = work.id;

    button.setAttribute(
      "aria-label",
      `${work.id}번 음악 작품`
    );

    button.style.setProperty(
      "--record-color",
      work.color
    );

    button.innerHTML = `
      <div class="album-cover">
        <span>RECORD</span>
        <strong>${formatNumber(work.id)}</strong>
        <i></i>
        <small>UNTITLED</small>
      </div>
    `;

    button.addEventListener("click", () => {
      extractAlbum(index);
    });

    if (index < 6) {
      topShelf.appendChild(button);
    } else {
      bottomShelf.appendChild(button);
    }

  });
}

function getAlbum(index) {

  return document.querySelector(
    `.shelf-record[data-id="${musicWorks[index].id}"]`
  );
}

/* FLYING ALBUM */

function createFlyingAlbum(work, rect) {

  const flying = document.createElement("div");

  flying.className = "flying-album";

  flying.style.setProperty(
    "--record-color",
    work.color
  );

  Object.assign(flying.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`
  });

  flying.innerHTML = `
    <div class="album-cover">
      <span>RECORD</span>
      <strong>${formatNumber(work.id)}</strong>
      <i></i>
      <small>UNTITLED</small>
    </div>
  `;

  document.body.appendChild(flying);

  return flying;
}

/* OPEN ALBUM */

async function extractAlbum(index) {

  if (isAnimating || musicModal.open) return;

  isAnimating = true;
  currentIndex = index;

  const work = musicWorks[index];
  const source = getAlbum(index);

  const rect = source.getBoundingClientRect();

  const flying = createFlyingAlbum(work, rect);

  source.classList.add("extracted");

  const size = Math.min(
    260,
    window.innerWidth * 0.45
  );

  const targetLeft =
    (window.innerWidth - size) / 2;

  const targetTop =
    (window.innerHeight - size) / 2;

  const animation = flying.animate(
    [
      {
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        transform: "rotate(0deg)"
      },
      {
        offset: 0.3,
        left: `${rect.left}px`,
        top: `${rect.top - 25}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        transform: "rotate(-5deg)"
      },
      {
        left: `${targetLeft}px`,
        top: `${targetTop}px`,
        width: `${size}px`,
        height: `${size}px`,
        transform: "rotate(0deg)"
      }
    ],
    {
      duration: reducedMotion ? 1 : 800,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards"
    }
  );

  await animation.finished;

  renderTrack();

  recordCarrier.style.visibility = "hidden";

  musicModal.showModal();

  flying.remove();

  await insertRecord();

  isAnimating = false;
}

/* INSERT VINYL */

async function insertRecord() {

  const albumRect =
    albumDisplay.getBoundingClientRect();

  const recordRect =
    recordCarrier.getBoundingClientRect();

  const albumCenterX =
    albumRect.left + albumRect.width / 2;

  const albumCenterY =
    albumRect.top + albumRect.height / 2;

  const recordCenterX =
    recordRect.left + recordRect.width / 2;

  const recordCenterY =
    recordRect.top + recordRect.height / 2;

  const dx = albumCenterX - recordCenterX;
  const dy = albumCenterY - recordCenterY;

  const scale =
    albumRect.width * 0.92 / recordRect.width;

  recordCarrier.style.visibility = "visible";

  const animation = recordCarrier.animate(
    [
      {
        transform:
          `translate(${dx}px, calc(-50% + ${dy}px)) scale(${scale})`,
        opacity: 0
      },
      {
        offset: 0.15,
        transform:
          `translate(${dx}px, calc(-50% + ${dy}px)) scale(${scale})`,
        opacity: 1
      },
      {
        offset: 0.5,
        transform:
          `translate(${dx + albumRect.width * 0.75}px, calc(-50% + ${dy - 15}px)) scale(${scale})`,
        opacity: 1
      },
      {
        transform: "translateY(-50%) scale(1)",
        opacity: 1
      }
    ],
    {
      duration: reducedMotion ? 1 : 1250,
      easing: "ease-in-out"
    }
  );

  await animation.finished;

  $("playerStatus").textContent =
    demoMode ? "DEMO MODE · 음원 준비 중" : "READY TO PLAY";
}

/* REMOVE VINYL */

async function removeRecord() {

  const albumRect =
    albumDisplay.getBoundingClientRect();

  const recordRect =
    recordCarrier.getBoundingClientRect();

  const dx =
    albumRect.left + albumRect.width / 2 -
    recordRect.left - recordRect.width / 2;

  const dy =
    albumRect.top + albumRect.height / 2 -
    recordRect.top - recordRect.height / 2;

  const scale =
    albumRect.width * 0.92 / recordRect.width;

  const animation = recordCarrier.animate(
    [
      {
        transform: "translateY(-50%) scale(1)",
        opacity: 1
      },
      {
        offset: 0.65,
        transform:
          `translate(${dx + albumRect.width * 0.7}px, calc(-50% + ${dy - 15}px)) scale(${scale})`,
        opacity: 1
      },
      {
        transform:
          `translate(${dx}px, calc(-50% + ${dy}px)) scale(${scale})`,
        opacity: 0
      }
    ],
    {
      duration: reducedMotion ? 1 : 900,
      easing: "ease-in-out"
    }
  );

  await animation.finished;

  recordCarrier.style.visibility = "hidden";
}

/* RENDER TRACK */

function renderTrack() {

  stopPlayback();

  const work = musicWorks[currentIndex];
  const number = formatNumber(work.id);

  playerStage.style.setProperty(
    "--active-color",
    work.color
  );

  $("recordNumber").textContent =
    `RECORD ${number} / ${total}`;

  $("albumNumber").textContent = number;
  $("vinylNumber").textContent = number;

  $("pagination").textContent =
    `${number} / ${total}`;

  $("trackTitle").textContent =
    `RECORD No. ${number}`;

  $("trackArtist").textContent = "UNTITLED";
  $("trackArtist").className = "";

  demoMode = work.demo === true;
  demoTime = 0;

  audio.removeAttribute("src");

  if (!demoMode) {
    audio.src = work.audio;
  }

  audio.load();

  seekBar.max = work.duration || 30;
  seekBar.value = 0;

  $("currentTime").textContent = "0:00";

  $("durationTime").textContent =
    formatTime(work.duration || 30);

  $("playerStatus").textContent =
    "LOADING RECORD";

  answerResult.innerHTML = "";
  answerResult.className = "answer-result";

  humanButton.disabled = false;
  aiButton.disabled = false;

  humanButton.className = "";
  aiButton.className = "";

  if (answers[work.id]) {
    showAnswer(work);
  }
}

/* PLAYBACK DURATION */

function getDuration() {

  const work = musicWorks[currentIndex];

  const limit = work.duration || 30;

  if (demoMode) return limit;

  if (Number.isFinite(audio.duration)) {
    return Math.min(audio.duration, limit);
  }

  return limit;
}

/* PLAYER VISUALS */

function updatePlayerVisuals(playing) {

  isPlaying = playing;

  vinyl.classList.toggle(
    "spinning",
    playing
  );

  tonearm.classList.toggle(
    "engaged",
    playing
  );

  $("powerLight").classList.toggle(
    "active",
    playing
  );

  playButton.textContent =
    playing ? "Ⅱ" : "▶";

  playButton.setAttribute(
    "aria-label",
    playing ? "일시 정지" : "재생"
  );

  if (playing) {

    $("playerStatus").textContent =
      demoMode
        ? "DEMO PLAYING · 33⅓ RPM"
        : "NOW PLAYING · 33⅓ RPM";

  } else {

    $("playerStatus").textContent = "PAUSED";

  }
}

/* PLAY MUSIC */

async function playMusic() {

  if (isAnimating || isPlaying) return;

  const token = ++playbackToken;

  const duration = getDuration();

  if (demoMode) {

    if (demoTime >= duration) {
      demoTime = 0;
    }

  } else {

    if (audio.currentTime >= duration) {
      audio.currentTime = 0;
    }

  }

  tonearm.classList.add("engaged");

  $("playerStatus").textContent =
    "LOWERING NEEDLE";

  playButton.disabled = true;

  await wait(850);

  if (
    token !== playbackToken ||
    !musicModal.open
  ) {
    playButton.disabled = false;
    return;
  }

  if (demoMode) {

    updatePlayerVisuals(true);

    startDemoPlayback();

  } else {

    try {

      await audio.play();

      if (token !== playbackToken) {
        audio.pause();
        return;
      }

      updatePlayerVisuals(true);

    } catch (error) {

      updatePlayerVisuals(false);

      $("playerStatus").textContent =
        "음원을 재생할 수 없습니다. 파일을 확인해주세요.";

    }

  }

  playButton.disabled = false;
}

/* DEMO PLAYBACK */

function startDemoPlayback() {

  clearInterval(demoTimer);

  demoStartedAt =
    performance.now() - demoTime * 1000;

  demoTimer = setInterval(() => {

    demoTime =
      (performance.now() - demoStartedAt) / 1000;

    const duration = getDuration();

    if (demoTime >= duration) {

      demoTime = duration;

      updateTimeline(demoTime);

      finishPlayback();

      return;
    }

    updateTimeline(demoTime);

  }, 100);
}

/* PAUSE */

function stopPlayback() {

  playbackToken++;

  audio.pause();

  clearInterval(demoTimer);
  demoTimer = null;

  playButton.disabled = false;

  updatePlayerVisuals(false);
}

function togglePlayback() {

  if (isAnimating) return;

  if (isPlaying) {

    stopPlayback();

  } else {

    playMusic();

  }
}

/* FINISH PLAYBACK */

function finishPlayback() {

  stopPlayback();

  $("playerStatus").textContent =
    "PLAYBACK COMPLETE";
}

/* TIMELINE */

function updateTimeline(time) {

  const duration = getDuration();

  seekBar.max = duration;
  seekBar.value = Math.min(time, duration);

  $("currentTime").textContent =
    formatTime(time);

  $("durationTime").textContent =
    formatTime(duration);
}

audio.addEventListener("loadedmetadata", () => {

  if (!demoMode) {
    updateTimeline(audio.currentTime);
  }

});

audio.addEventListener("timeupdate", () => {

  if (demoMode) return;

  const duration = getDuration();

  if (audio.currentTime >= duration) {

    audio.currentTime = duration;

    finishPlayback();

  }

  updateTimeline(audio.currentTime);

});

audio.addEventListener("ended", () => {

  if (!demoMode) {
    finishPlayback();
  }

});

audio.addEventListener("waiting", () => {

  if (!demoMode && isPlaying) {

    vinyl.classList.remove("spinning");

    $("playerStatus").textContent =
      "BUFFERING";

  }

});

audio.addEventListener("playing", () => {

  if (!demoMode && isPlaying) {
    updatePlayerVisuals(true);
  }

});

audio.addEventListener("error", () => {

  if (!demoMode && musicModal.open) {

    stopPlayback();

    $("playerStatus").textContent =
      "음원 파일을 찾을 수 없습니다.";

  }

});

seekBar.addEventListener("input", () => {

  if (isAnimating) return;

  const time = Number(seekBar.value);

  if (demoMode) {

    demoTime = time;

    if (isPlaying) {
      startDemoPlayback();
    }

  } else if (Number.isFinite(audio.duration)) {

    audio.currentTime = time;

  } else {

    return;

  }

  updateTimeline(time);

});

/* ANSWER */

function selectAnswer(choice) {

  if (isAnimating) return;

  const work = musicWorks[currentIndex];

  if (answers[work.id]) return;

  answers[work.id] = {
    choice: choice,
    correct: choice === work.answer
  };

  showAnswer(work);

  updateAlbumStatus(work);

  updateProgress();
}

function showAnswer(work) {

  const result = answers[work.id];

  if (!result) return;

  humanButton.disabled = true;
  aiButton.disabled = true;

  const selectedButton =
    result.choice === "human"
      ? humanButton
      : aiButton;

  selectedButton.classList.add(
    result.correct
      ? "selected-correct"
      : "selected-incorrect"
  );

  $("trackTitle").textContent = work.title;

  $("trackArtist").textContent = work.artist;

  $("trackArtist").className = "revealed";

  answerResult.className =
    `answer-result ${
      result.correct ? "correct" : "incorrect"
    }`;

  const heading = document.createElement("h3");

  heading.textContent =
    result.correct ? "CORRECT ✓" : "INCORRECT ×";

  const creator = document.createElement("p");

  creator.textContent =
    `정답: ${work.answer.toUpperCase()} · ${work.artist}`;

  const description = document.createElement("p");

  description.textContent = work.description;

  answerResult.replaceChildren(
    heading,
    creator,
    description
  );
}

function updateAlbumStatus(work) {

  const album = document.querySelector(
    `.shelf-record[data-id="${work.id}"]`
  );

  const result = answers[work.id];

  album.classList.remove(
    "correct",
    "incorrect"
  );

  album.classList.add(
    result.correct ? "correct" : "incorrect"
  );
}

/* NEXT / PREVIOUS TRACK */

async function moveTrack(direction) {

  if (isAnimating || !musicModal.open) return;

  isAnimating = true;

  stopPlayback();

  await wait(500);

  await removeRecord();

  getAlbum(currentIndex).classList.remove(
    "extracted"
  );

  currentIndex =
    (currentIndex + direction + total) % total;

  getAlbum(currentIndex).classList.add(
    "extracted"
  );

  renderTrack();

  await insertRecord();

  isAnimating = false;
}

/* RETURN ALBUM */

async function returnAlbum() {

  if (isAnimating || !musicModal.open) return;

  isAnimating = true;

  stopPlayback();

  await wait(500);

  await removeRecord();

  const work = musicWorks[currentIndex];

  const source = getAlbum(currentIndex);

  const albumRect =
    albumDisplay.getBoundingClientRect();

  const flying =
    createFlyingAlbum(work, albumRect);

  musicModal.close();

  const target =
    source.getBoundingClientRect();

  const animation = flying.animate(
    [
      {
        left: `${albumRect.left}px`,
        top: `${albumRect.top}px`,
        width: `${albumRect.width}px`,
        height: `${albumRect.height}px`,
        transform: "rotate(0deg)"
      },
      {
        offset: 0.7,
        left: `${target.left}px`,
        top: `${target.top - 20}px`,
        width: `${target.width}px`,
        height: `${target.height}px`,
        transform: "rotate(-4deg)"
      },
      {
        left: `${target.left}px`,
        top: `${target.top}px`,
        width: `${target.width}px`,
        height: `${target.height}px`,
        transform: "rotate(0deg)"
      }
    ],
    {
      duration: reducedMotion ? 1 : 750,
      easing: "ease-in-out",
      fill: "forwards"
    }
  );

  await animation.finished;

  flying.remove();

  source.classList.remove("extracted");

  isAnimating = false;

  source.focus({
    preventScroll: true
  });
}

/* PROGRESS */

function updateProgress() {

  const answered = Object.keys(answers).length;

  $("progressText").textContent =
    `${answered} / ${total}`;

  $("progressFill").style.width =
    `${answered / total * 100}%`;
}

/* SCORE */

function showScore() {

  const answered = Object.keys(answers).length;

  const correct = Object.values(answers).filter(
    result => result.correct
  ).length;

  const incorrect = answered - correct;

  const accuracy = answered
    ? Math.round(correct / answered * 100)
    : 0;

  $("scoreContent").innerHTML = `
    <div class="score-value">
      ${accuracy}%
    </div>

    <div class="score-detail">
      관람한 작품: ${answered} / ${total}<br>
      정답: ${correct}<br>
      오답: ${incorrect}<br>
      남은 작품: ${total - answered}
    </div>
  `;

  scoreModal.showModal();
}

/* EVENTS */

playButton.addEventListener(
  "click",
  togglePlayback
);

humanButton.addEventListener("click", () => {
  selectAnswer("human");
});

aiButton.addEventListener("click", () => {
  selectAnswer("ai");
});

$("prevTrack").addEventListener("click", () => {
  moveTrack(-1);
});

$("nextTrack").addEventListener("click", () => {
  moveTrack(1);
});

$("prevRecord").addEventListener("click", () => {
  moveTrack(-1);
});

$("nextRecord").addEventListener("click", () => {
  moveTrack(1);
});

$("closeMusic").addEventListener(
  "click",
  returnAlbum
);

$("scoreButton").addEventListener(
  "click",
  showScore
);

$("closeScore").addEventListener("click", () => {
  scoreModal.close();
});

musicModal.addEventListener("cancel", event => {

  event.preventDefault();

  returnAlbum();

});

musicModal.addEventListener("click", event => {

  if (event.target === musicModal) {
    returnAlbum();
  }

});

document.addEventListener("keydown", event => {

  if (!musicModal.open || isAnimating) return;

  if (
    event.target instanceof HTMLInputElement
  ) return;

  if (event.key === "ArrowLeft") {

    event.preventDefault();

    moveTrack(-1);

  }

  if (event.key === "ArrowRight") {

    event.preventDefault();

    moveTrack(1);

  }

  if (
    event.code === "Space" &&
    !(event.target instanceof HTMLButtonElement)
  ) {

    event.preventDefault();

    togglePlayback();

  }

});

/* INITIALIZE */

createAlbums();

updateProgress();
