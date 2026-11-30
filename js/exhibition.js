const wallTrack = document.getElementById("wallTrack");
const wallIndicator = document.getElementById("wallIndicator");

const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");

const artModal = document.getElementById("artModal");
const scoreModal = document.getElementById("scoreModal");

const modalImage = document.getElementById("modalImage");
const modalNumber = document.getElementById("modalNumber");
const modalTitle = document.getElementById("modalTitle");

const humanButton = document.getElementById("humanButton");
const aiButton = document.getElementById("aiButton");
const answerResult = document.getElementById("answerResult");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

let currentWall = 0;
let currentArtwork = null;

const totalWalls = 2;
const answers = {};

/* 임시 작품 이미지 생성 */

function placeholderImage(id) {
    const colors = [
        "#879b9b",
        "#b6a58b",
        "#9b8479",
        "#687e91",
        "#b5b3a2",
        "#8d9a7b"
    ];

    const color = colors[(id - 1) % colors.length];

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 400 300">

            <rect width="400" height="300"
                  fill="${color}"/>

            <circle cx="${100 + id * 12}"
                    cy="85" r="45"
                    fill="#e7d8b9"/>

            <path d="M0 230 Q100 90 200 190
                     T400 150 V300 H0Z"
                  fill="#526b65"/>

            <path d="M0 260 Q180 170 400 245
                     V300 H0Z"
                  fill="#b9ad92"/>

            <text x="200" y="280"
                  text-anchor="middle"
                  fill="white"
                  font-size="12"
                  letter-spacing="4">
                PREVIEW ${id}
            </text>

        </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8,"
        + encodeURIComponent(svg);
}

/* 이미지 불러오기 */

function setArtworkImage(img, artwork) {
    img.onerror = function () {
        img.onerror = null;
        img.src = placeholderImage(artwork.id);
    };

    img.src = artwork.image;
}

/* 전시 벽 생성 */

function createGallery() {
    wallTrack.innerHTML = "";

    for (let wall = 0; wall < totalWalls; wall++) {

        const wallElement = document.createElement("div");
        wallElement.className = "exhibition-wall";

        const works = artWorks.filter(
            artwork => artwork.wall === wall
        );

        works.forEach(artwork => {

            const button = document.createElement("button");

            button.className = "artwork";
            button.dataset.id = artwork.id;

            button.style.setProperty("--x", artwork.x + "%");
            button.style.setProperty("--y", artwork.y + "%");
            button.style.setProperty("--w", artwork.w + "%");
            button.style.setProperty("--ratio", artwork.ratio);

            button.innerHTML = `
                <div class="art-frame ${artwork.frame}">
                    <img alt="작품 ${artwork.id}">
                </div>

                <div class="art-label">
                    WORK NO. ${String(artwork.id).padStart(2, "0")}
                    <small>UNKNOWN ARTIST</small>
                </div>
            `;

            setArtworkImage(
                button.querySelector("img"),
                artwork
            );

            button.addEventListener("click", () => {
                openArtwork(artwork);
            });

            wallElement.appendChild(button);
        });

        wallTrack.appendChild(wallElement);
    }

    updateWall();
}

/* 전시 벽 이동 */

function updateWall() {
    wallTrack.style.transform =
        `translateX(-${currentWall * 100}%)`;

    wallIndicator.textContent =
        `WALL ${String(currentWall + 1).padStart(2, "0")} / 02`;

    prevButton.disabled = currentWall === 0;
    nextButton.disabled = currentWall === totalWalls - 1;

    document.querySelectorAll(".exhibition-wall")
        .forEach((wall, index) => {
            wall.inert = index !== currentWall;
        });

    document.querySelector(".wall-window").scrollLeft = 0;
}

prevButton.addEventListener("click", () => {
    if (currentWall > 0) {
        currentWall--;
        updateWall();
    }
});

nextButton.addEventListener("click", () => {
    if (currentWall < totalWalls - 1) {
        currentWall++;
        updateWall();
    }
});

/* 키보드 방향키 이동 */

document.addEventListener("keydown", event => {
    if (artModal.open || scoreModal.open) return;

    if (event.key === "ArrowLeft") {
        prevButton.click();
    }

    if (event.key === "ArrowRight") {
        nextButton.click();
    }
});

/* 작품 확대 감상 */

function openArtwork(artwork) {
    currentArtwork = artwork;

    setArtworkImage(modalImage, artwork);

    modalNumber.textContent =
        `WORK NO. ${String(artwork.id).padStart(2, "0")}`;

    modalTitle.textContent = "UNKNOWN ARTIST";

    answerResult.hidden = true;
    answerResult.innerHTML = "";

    humanButton.disabled = false;
    aiButton.disabled = false;

    humanButton.classList.remove("selected");
    aiButton.classList.remove("selected");

    if (answers[artwork.id]) {
        showAnswer(answers[artwork.id]);
    }

    artModal.showModal();
}

/* 정답 선택 */

humanButton.addEventListener("click", () => {
    selectAnswer("human");
});

aiButton.addEventListener("click", () => {
    selectAnswer("ai");
});

function selectAnswer(choice) {
    if (!currentArtwork) return;

    if (answers[currentArtwork.id]) return;

    answers[currentArtwork.id] = choice;

    showAnswer(choice);
    updateProgress();
}

/* 결과 공개 */

function showAnswer(choice) {
    const artwork = currentArtwork;

    humanButton.disabled = true;
    aiButton.disabled = true;

    if (choice === "human") {
        humanButton.classList.add("selected");
    } else {
        aiButton.classList.add("selected");
    }

    answerResult.hidden = false;

    if (artwork.answer === null) {
        answerResult.innerHTML = `
            <h3>PREVIEW MODE</h3>
            <p>선택: ${choice.toUpperCase()}</p>
            <p>실제 작품 선정 후 정답과 해설이 공개됩니다.</p>
        `;
    } else {
        const correct = choice === artwork.answer;

        modalTitle.textContent = artwork.title;

        answerResult.innerHTML = `
            <h3>${correct ? "CORRECT." : "INCORRECT."}</h3>
            <p>정답: ${artwork.answer.toUpperCase()}</p>
            <p>창작자: ${artwork.artist}</p>
            <p>${artwork.description}</p>
        `;
    }

    const artworkButton = document.querySelector(
        `.artwork[data-id="${artwork.id}"]`
    );

    artworkButton.classList.add("answered");

    artworkButton.querySelector(".art-label small")
        .textContent = "VIEWED ✓";
}

/* 관람 진행률 */

function updateProgress() {
    const completed = Object.keys(answers).length;

    progressText.textContent =
        `${completed} / ${artWorks.length}`;

    progressFill.style.width =
        `${completed / artWorks.length * 100}%`;
}

/* 관람 기록 */

document.getElementById("scoreButton")
    .addEventListener("click", () => {

        const completed = Object.keys(answers).length;

        const graded = artWorks.filter(
            artwork =>
                answers[artwork.id] &&
                artwork.answer !== null
        );

        const correct = graded.filter(
            artwork =>
                answers[artwork.id] === artwork.answer
        ).length;

        const percentage = graded.length
            ? Math.round(correct / graded.length * 100) + "%"
            : "—";

        document.getElementById("scoreContent").innerHTML = `
            <p>정답률</p>
            <div class="score-number">${percentage}</div>
            <p>관람 완료: ${completed} / ${artWorks.length}</p>
            <p>정답: ${correct} / ${graded.length}</p>
        `;

        scoreModal.showModal();
    });

/* 팝업 닫기 */

document.getElementById("closeModal")
    .addEventListener("click", () => artModal.close());

document.getElementById("closeScore")
    .addEventListener("click", () => scoreModal.close());

[artModal, scoreModal].forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.close();
        }
    });
});

/* 초기 실행 */

createGallery();
updateProgress();
