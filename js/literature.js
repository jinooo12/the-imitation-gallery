
const topShelf = document.getElementById("topShelf");
const bottomShelf = document.getElementById("bottomShelf");

const bookModal = document.getElementById("bookModal");
const scoreModal = document.getElementById("scoreModal");

const openBook = document.getElementById("openBook");

const humanButton = document.getElementById("humanButton");
const aiButton = document.getElementById("aiButton");

const answerResult = document.getElementById("answerResult");

const answers = {};

let currentIndex = 0;
let isAnimating = false;

const total = literatureWorks.length;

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

/* TITLE DESIGN */

const titleStyle = document.createElement("style");

titleStyle.textContent = `
  #workTitle {
    margin-bottom: 8px;
    overflow-wrap: anywhere;
  }

  #workTitle.anonymous-title {
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(18px, 3vw, 32px);
    font-weight: 400;
    letter-spacing: -0.5px;
    color: #35312c;
  }

  #workTitle.revealed-title {
    font-family: "Noto Serif KR", serif;
    font-size: clamp(16px, 2.5vw, 25px);
    font-weight: 500;
    color: #35312c;
  }

  #workSubtitle {
    display: block;
    font-family: "Montserrat", "Noto Sans KR", sans-serif;
    font-size: 10px;
    letter-spacing: 4px;
    font-weight: 500;
    color: #998e7c;
    margin-bottom: 20px;
    line-height: 1.6;
  }

  #workSubtitle.revealed-subtitle {
    font-size: 10px;
    letter-spacing: 0.5px;
    color: #8c8170;
  }

  @media (max-width: 768px) {
    #workTitle.anonymous-title {
      font-size: clamp(14px, 4vw, 21px);
    }

    #workTitle.revealed-title {
      font-size: 16px;
    }

    #workSubtitle {
      font-size: 8px;
      letter-spacing: 2px;
      margin-bottom: 14px;
    }

    #workSubtitle.revealed-subtitle {
      font-size: 8px;
      letter-spacing: 0;
    }
  }
`;

document.head.appendChild(titleStyle);

function updateWorkTitle(work, revealed = false) {

  const title = document.getElementById("workTitle");

  let subtitle = document.getElementById("workSubtitle");

  if (!subtitle) {
    subtitle = document.createElement("span");
    subtitle.id = "workSubtitle";

    title.insertAdjacentElement("afterend", subtitle);
  }

  if (revealed) {

    title.textContent = work.title;

    title.classList.remove("anonymous-title");
    title.classList.add("revealed-title");

    subtitle.textContent = work.artist;
    subtitle.className = "revealed-subtitle";

  } else {

    title.textContent =
      `WORK No. ${formatNumber(work.id)}`;

    title.classList.remove("revealed-title");
    title.classList.add("anonymous-title");

    subtitle.textContent = "UNTITLED";
    subtitle.className = "";
  }
}

/* CREATE BOOKS */

function createBooks() {

  topShelf.innerHTML = "";
  bottomShelf.innerHTML = "";

  literatureWorks.forEach((work, index) => {

    const button = document.createElement("button");

    button.className = "shelf-book";
    button.dataset.id = work.id;

    button.setAttribute(
      "aria-label",
      `${work.id}번 문학 작품`
    );

    button.style.setProperty(
      "--book-color",
      work.color
    );

    button.style.setProperty(
      "--book-height",
      `${work.height}%`
    );

    button.style.setProperty(
      "--book-width",
      `${work.width}%`
    );

    button.innerHTML = `
      <div class="book-spine">
        <span class="spine-label">VOLUME</span>

        <span class="spine-number">
          ${formatNumber(work.id)}
        </span>

        <span class="spine-decoration"></span>
      </div>
    `;

    button.addEventListener("click", () => {
      extractBook(index);
    });

    if (index < 6) {
      topShelf.appendChild(button);
    } else {
      bottomShelf.appendChild(button);
    }

  });
}

function getShelfBook(index) {

  return document.querySelector(
    `.shelf-book[data-id="${literatureWorks[index].id}"]`
  );
}

/* FLYING BOOK */

function createFlyingBook(work, rect) {

  const flyingBook = document.createElement("div");

  flyingBook.className = "flying-book";

  flyingBook.style.setProperty(
    "--book-color",
    work.color
  );

  Object.assign(flyingBook.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`
  });

  flyingBook.textContent =
    `VOL. ${formatNumber(work.id)}`;

  document.body.appendChild(flyingBook);

  return flyingBook;
}

/* EXTRACT BOOK */

async function extractBook(index) {

  if (isAnimating || bookModal.open) return;

  isAnimating = true;
  currentIndex = index;

  const work = literatureWorks[index];
  const source = getShelfBook(index);

  const rect = source.getBoundingClientRect();

  const flyingBook = createFlyingBook(work, rect);

  source.classList.add("extracted");

  const targetWidth = Math.min(
    250,
    window.innerWidth * 0.38
  );

  const targetHeight = Math.min(
    350,
    window.innerHeight * 0.55
  );

  const targetLeft =
    (window.innerWidth - targetWidth) / 2;

  const targetTop =
    (window.innerHeight - targetHeight) / 2;

  const animation = flyingBook.animate(
    [
      {
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        transform: "perspective(900px) rotateY(0deg)"
      },
      {
        offset: 0.3,
        left: `${rect.left}px`,
        top: `${rect.top - 30}px`,
        width: `${rect.width * 1.15}px`,
        height: `${rect.height * 1.05}px`,
        transform:
          "perspective(900px) rotateY(-35deg)"
      },
      {
        left: `${targetLeft}px`,
        top: `${targetTop}px`,
        width: `${targetWidth}px`,
        height: `${targetHeight}px`,
        transform:
          "perspective(900px) rotateY(0deg)"
      }
    ],
    {
      duration: reducedMotion ? 1 : 850,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards"
    }
  );

  await animation.finished;

  renderBook();

  openBook.classList.remove("closing", "turning");
  openBook.classList.add("opening");

  bookModal.showModal();

  flyingBook.remove();

  await wait(900);

  openBook.classList.remove("opening");

  isAnimating = false;
}

/* RENDER BOOK CONTENT */

function renderBook() {

  const work = literatureWorks[currentIndex];

  const number = formatNumber(work.id);

  document.getElementById("volumeNumber").textContent =
    `VOLUME ${number} / ${total}`;

  document.getElementById("coverNumber").textContent =
    `VOL. ${number}`;

  document.getElementById("readerPagination").textContent =
    `${number} / ${total}`;

  /* 작품 번호 및 부제목 표시 */

  updateWorkTitle(work, false);

  document.getElementById("leftText").textContent =
    work.left;

  document.getElementById("rightText").textContent =
    work.right;

  openBook.style.setProperty(
    "--active-color",
    work.color
  );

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

/* ANSWER */

function selectAnswer(choice) {

  if (isAnimating) return;

  const work = literatureWorks[currentIndex];

  if (answers[work.id]) return;

  answers[work.id] = {
    choice: choice,
    correct: choice === work.answer
  };

  showAnswer(work);
  updateBookStatus(work);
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

  /* 실제 작품 제목과 작가 공개 */

  updateWorkTitle(work, true);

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

function updateBookStatus(work) {

  const book = document.querySelector(
    `.shelf-book[data-id="${work.id}"]`
  );

  const result = answers[work.id];

  book.classList.remove("correct", "incorrect");

  book.classList.add(
    result.correct ? "correct" : "incorrect"
  );
}

/* NEXT / PREVIOUS BOOK */

async function moveBook(direction) {

  if (isAnimating || !bookModal.open) return;

  isAnimating = true;

  getShelfBook(currentIndex).classList.remove(
    "extracted"
  );

  currentIndex =
    (currentIndex + direction + total) % total;

  getShelfBook(currentIndex).classList.add(
    "extracted"
  );

  openBook.classList.remove("turning");

  void openBook.offsetWidth;

  renderBook();

  openBook.classList.add("turning");

  await wait(450);

  openBook.classList.remove("turning");

  isAnimating = false;
}

/* RETURN BOOK */

async function returnBook() {

  if (isAnimating || !bookModal.open) return;

  isAnimating = true;

  const work = literatureWorks[currentIndex];

  const source = getShelfBook(currentIndex);

  openBook.classList.remove("opening", "turning");
  openBook.classList.add("closing");

  await wait(650);

  const coverRect = document
    .getElementById("bookCover")
    .getBoundingClientRect();

  const flyingBook = createFlyingBook(
    work,
    coverRect
  );

  bookModal.close();

  openBook.classList.remove("closing");

  const target = source.getBoundingClientRect();

  const animation = flyingBook.animate(
    [
      {
        left: `${coverRect.left}px`,
        top: `${coverRect.top}px`,
        width: `${coverRect.width}px`,
        height: `${coverRect.height}px`,
        transform:
          "perspective(900px) rotateY(0deg)"
      },
      {
        offset: 0.7,
        left: `${target.left}px`,
        top: `${target.top - 25}px`,
        width: `${target.width}px`,
        height: `${target.height}px`,
        transform:
          "perspective(900px) rotateY(-30deg)"
      },
      {
        left: `${target.left}px`,
        top: `${target.top}px`,
        width: `${target.width}px`,
        height: `${target.height}px`,
        transform:
          "perspective(900px) rotateY(0deg)"
      }
    ],
    {
      duration: reducedMotion ? 1 : 750,
      easing: "ease-in-out",
      fill: "forwards"
    }
  );

  await animation.finished;

  flyingBook.remove();

  source.classList.remove("extracted");

  isAnimating = false;

  source.focus({ preventScroll: true });
}

/* PROGRESS */

function updateProgress() {

  const answered = Object.keys(answers).length;

  document.getElementById("progressText").textContent =
    `${answered} / ${total}`;

  document.getElementById("progressFill").style.width =
    `${(answered / total) * 100}%`;
}

/* SCORE */

function showScore() {

  const answered = Object.keys(answers).length;

  const correct = Object.values(answers).filter(
    result => result.correct
  ).length;

  const incorrect = answered - correct;

  const accuracy = answered
    ? Math.round((correct / answered) * 100)
    : 0;

  document.getElementById("scoreContent").innerHTML = `
    <div class="score-value">${accuracy}%</div>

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

humanButton.addEventListener("click", () => {
  selectAnswer("human");
});

aiButton.addEventListener("click", () => {
  selectAnswer("ai");
});

document.getElementById("closeBook")
  .addEventListener("click", returnBook);

document.getElementById("prevBook")
  .addEventListener("click", () => moveBook(-1));

document.getElementById("nextBook")
  .addEventListener("click", () => moveBook(1));

document.getElementById("scoreButton")
  .addEventListener("click", showScore);

document.getElementById("closeScore")
  .addEventListener("click", () => {
    scoreModal.close();
  });

bookModal.addEventListener("cancel", event => {
  event.preventDefault();
  returnBook();
});

bookModal.addEventListener("click", event => {

  if (event.target === bookModal) {
    returnBook();
  }

});

document.addEventListener("keydown", event => {

  if (!bookModal.open || isAnimating) return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    moveBook(-1);
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    moveBook(1);
  }

});

/* INITIALIZE */

createBooks();
updateProgress();


/* ========================================
   관람 기록 저장 및 복원
======================================== */

const savedLiteratureAnswers =
    GalleryProgress.load("literature");

literatureWorks.forEach(work => {

    const saved =
        savedLiteratureAnswers[work.id];

    if (saved &&
        (saved.choice === "human" ||
         saved.choice === "ai")) {

        answers[work.id] = {
            choice: saved.choice,
            correct: saved.choice === work.answer
        };

        updateBookStatus(work);

    }

});

const originalLiteratureUpdateProgress =
    updateProgress;

updateProgress = function () {

    originalLiteratureUpdateProgress();

    GalleryProgress.save(
        "literature",
        answers,
        literatureWorks
    );

};

updateProgress();

/* 뒤로 가기 시 저장 기록 다시 불러오기 */

window.addEventListener("pageshow", event => {

    if (event.persisted) {
        window.location.reload();
    }

});
