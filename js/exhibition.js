/* ========================================
   THE IMITATION GALLERY
   ART EXHIBITION
======================================== */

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
let currentIndex = 0;

const totalWalls = 2;
const answers = {};


/* ========================================
   추가 디자인
   좌우 이동 버튼 + 정답 / 오답 조명
======================================== */

const additionalStyle = document.createElement("style");

additionalStyle.textContent = `

    /* 정답 및 오답 액자 조명 */

    .artwork .art-frame {
        transition:
            box-shadow 0.5s ease,
            outline-color 0.5s ease;
    }

    .artwork.correct .art-frame {
        outline: 1px solid rgba(75, 170, 110, 0.65);

        box-shadow:
            0 5px 12px rgba(0, 0, 0, 0.12),
            0 0 8px rgba(75, 170, 110, 0.55),
            0 0 20px rgba(75, 170, 110, 0.30),
            0 0 32px rgba(75, 170, 110, 0.15)
            !important;
    }

    .artwork.incorrect .art-frame {
        outline: 1px solid rgba(210, 80, 80, 0.45);

        box-shadow:
            0 5px 12px rgba(0, 0, 0, 0.12),
            0 0 8px rgba(210, 80, 80, 0.55),
            0 0 20px rgba(210, 80, 80, 0.30),
            0 0 32px rgba(210, 80, 80, 0.15)
            !important;
    }

    .artwork.correct .art-label small {
        color: #47845b;
    }

    .artwork.incorrect .art-label small {
        color: #b65c5c;
    }


    /* 상세 화면 이미지 영역 */

    .modal-image-area {
        position: relative;
        touch-action: pan-y;
    }


    /* 이전 / 다음 작품 이동 버튼 */

    .modal-nav {
        position: absolute;
        top: 45%;
        transform: translateY(-50%);

        width: 44px;
        height: 44px;

        border: 1px solid rgba(0, 0, 0, 0.1);
        border-radius: 50%;

        background: rgba(255, 255, 255, 0.95);
        color: #222;

        font-size: 22px;
        font-weight: 400;

        display: flex;
        align-items: center;
        justify-content: center;

        cursor: pointer;
        z-index: 5;

        box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);

        transition:
            background 0.25s ease,
            color 0.25s ease,
            box-shadow 0.25s ease;
    }

    .modal-nav:hover {
        background: #222;
        color: #fff;

        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
    }

    .modal-nav:focus-visible {
        outline: 2px solid #777;
        outline-offset: 3px;
    }

    .modal-prev {
        left: 8px;
    }

    .modal-next {
        right: 8px;
    }


    /* 작품 위치 표시 */

    .modal-pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;

        gap: 9px;
        margin-top: 20px;
    }

    .modal-dot {
        width: 7px;
        height: 7px;

        padding: 0;
        border: none;
        border-radius: 50%;

        background: #d0d0d0;
        cursor: pointer;

        transition:
            background 0.25s ease,
            transform 0.25s ease;
    }

    .modal-dot.correct {
        background: #79a98a;
    }

    .modal-dot.incorrect {
        background: #c98282;
    }

    .modal-dot.active {
        transform: scale(1.6);
        outline: 1px solid #555;
        outline-offset: 3px;
    }

    .modal-dot.active:not(.correct):not(.incorrect) {
        background: #222;
    }


    /* 관람 안내 문구 */

    .modal-navigation-guide {
        margin-top: 14px;

        text-align: center;
        font-size: 9px;
        letter-spacing: 2px;
        color: #888;
    }


    /* 정답 / 오답 해설 제목 */

    #answerResult.result-correct h3 {
        color: #47845b;
    }

    #answerResult.result-incorrect h3 {
        color: #b65c5c;
    }


    /* 작품 이동 애니메이션 */

    .artwork-change {
        animation: artworkFade 0.3s ease;
    }

    @keyframes artworkFade {

        from {
            opacity: 0;
            transform: translateX(8px);
        }

        to {
            opacity: 1;
            transform: translateX(0);
        }
    }


    /* 모바일 화면 */

    @media (max-width: 768px) {

        .modal-nav {
            width: 36px;
            height: 36px;
            font-size: 18px;
        }

        .modal-prev {
            left: 5px;
        }

        .modal-next {
            right: 5px;
        }

        .modal-navigation-guide {
            letter-spacing: 1px;
        }

        .modal-dot {
            width: 9px;
            height: 9px;
        }
    }

    @media (prefers-reduced-motion: reduce) {

        .artwork-change {
            animation: none;
        }

        .artwork .art-frame,
        .modal-nav,
        .modal-dot {
            transition: none;
        }
    }
`;

document.head.appendChild(additionalStyle);


/* ========================================
   상세 화면 이동 버튼 생성
======================================== */

const modalImageArea =
    artModal.querySelector(".modal-image-area")
    || modalImage.parentElement;

modalImageArea.classList.add("modal-image-area");

const modalPrev = document.createElement("button");

modalPrev.type = "button";
modalPrev.className = "modal-nav modal-prev";
modalPrev.textContent = "←";
modalPrev.setAttribute("aria-label", "이전 작품");

const modalNext = document.createElement("button");

modalNext.type = "button";
modalNext.className = "modal-nav modal-next";
modalNext.textContent = "→";
modalNext.setAttribute("aria-label", "다음 작품");

modalImageArea.appendChild(modalPrev);
modalImageArea.appendChild(modalNext);


/* ========================================
   작품 위치 표시 생성
======================================== */

const pagination = document.createElement("div");

pagination.className = "modal-pagination";

const navigationGuide = document.createElement("p");

navigationGuide.className = "modal-navigation-guide";
navigationGuide.textContent = "← EXPLORE ARTWORKS →";

modalImageArea.appendChild(pagination);
modalImageArea.appendChild(navigationGuide);


/* ========================================
   이미지 오류 처리
======================================== */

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


function setArtworkImage(img, artwork) {

    img.onerror = function () {

        img.onerror = null;
        img.src = placeholderImage(artwork.id);
    };

    img.src = artwork.image;
}


/* ========================================
   전시 벽 생성
======================================== */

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

            button.type = "button";
            button.className = "artwork";
            button.dataset.id = artwork.id;

            button.style.setProperty(
                "--x", artwork.x + "%"
            );

            button.style.setProperty(
                "--y", artwork.y + "%"
            );

            button.style.setProperty(
                "--w", artwork.w + "%"
            );

            button.style.setProperty(
                "--ratio", artwork.ratio
            );

            button.innerHTML = `
                <div class="art-frame ${artwork.frame}">
                    <img alt="작품 ${artwork.id}">
                </div>

                <div class="art-label">

                    WORK NO.
                    ${String(artwork.id).padStart(2, "0")}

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
    updateArtworkStatus();
}


/* ========================================
   전시 벽 이동
======================================== */

function updateWall() {

    wallTrack.style.transform =
        `translateX(-${currentWall * 100}%)`;

    wallIndicator.textContent =
        `WALL ${String(currentWall + 1).padStart(2, "0")} / 02`;

    prevButton.disabled = currentWall === 0;

    nextButton.disabled =
        currentWall === totalWalls - 1;

    document.querySelectorAll(".exhibition-wall")
        .forEach((wall, index) => {

            wall.inert = index !== currentWall;
        });

    const wallWindow =
        document.querySelector(".wall-window");

    if (wallWindow) {
        wallWindow.scrollLeft = 0;
    }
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


/* ========================================
   작품 확대 감상
======================================== */

function openArtwork(artwork) {

    const index = artWorks.findIndex(
        item => item.id === artwork.id
    );

    if (index === -1) return;

    currentIndex = index;

    renderArtwork();

    if (!artModal.open) {

        artModal.showModal();
    }
}


/* ========================================
   현재 작품 화면 표시
======================================== */

function renderArtwork() {

    currentArtwork = artWorks[currentIndex];

    setArtworkImage(modalImage, currentArtwork);

    modalNumber.textContent =
        `ARTWORK ${String(currentIndex + 1).padStart(2, "0")} / ${String(artWorks.length).padStart(2, "0")}`;

    modalTitle.textContent = "UNKNOWN ARTIST";

    modalImage.alt =
        `전시 작품 ${currentIndex + 1}`;

    answerResult.hidden = true;
    answerResult.innerHTML = "";

    answerResult.classList.remove(
        "result-correct",
        "result-incorrect"
    );

    humanButton.disabled = false;
    aiButton.disabled = false;

    humanButton.classList.remove("selected");
    aiButton.classList.remove("selected");


    /* 이전에 답변한 작품은 기존 결과 유지 */

    if (answers[currentArtwork.id]) {

        showAnswer(answers[currentArtwork.id]);
    }

    updatePagination();


    /* 작품 변경 애니메이션 */

    modalImage.classList.remove("artwork-change");

    void modalImage.offsetWidth;

    modalImage.classList.add("artwork-change");

    artModal.scrollTop = 0;
}


/* ========================================
   이전 / 다음 작품 이동
======================================== */

function moveArtwork(direction) {

    if (!artModal.open) return;

    currentIndex =
        (currentIndex + direction + artWorks.length)
        % artWorks.length;

    renderArtwork();
}


modalPrev.addEventListener("click", () => {

    moveArtwork(-1);
});


modalNext.addEventListener("click", () => {

    moveArtwork(1);
});


/* ========================================
   작품 위치 표시 업데이트
======================================== */

function updatePagination() {

    if (pagination.children.length !== artWorks.length) {

        pagination.innerHTML = "";

        artWorks.forEach((artwork, index) => {

            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "modal-dot";

            dot.setAttribute(
                "aria-label",
                `${index + 1}번 작품 보기`
            );

            dot.addEventListener("click", () => {

                currentIndex = index;

                renderArtwork();
            });

            pagination.appendChild(dot);
        });
    }

    Array.from(pagination.children)
        .forEach((dot, index) => {

            const artwork = artWorks[index];

            const choice = answers[artwork.id];

            const active = index === currentIndex;

            dot.classList.remove(
                "correct",
                "incorrect"
            );

            dot.classList.toggle("active", active);

            if (choice && artwork.answer != null) {

                dot.classList.add(
                    choice === artwork.answer
                        ? "correct"
                        : "incorrect"
                );
            }

            if (active) {

                dot.setAttribute("aria-current", "true");

            } else {

                dot.removeAttribute("aria-current");
            }
        });
}


/* ========================================
   키보드 방향키
======================================== */

document.addEventListener("keydown", event => {

    if (scoreModal.open) return;

    if (
        event.key !== "ArrowLeft" &&
        event.key !== "ArrowRight"
    ) return;

    event.preventDefault();

    if (artModal.open) {

        if (event.key === "ArrowLeft") {

            moveArtwork(-1);
        }

        if (event.key === "ArrowRight") {

            moveArtwork(1);
        }

        return;
    }

    if (event.key === "ArrowLeft") {

        prevButton.click();
    }

    if (event.key === "ArrowRight") {

        nextButton.click();
    }
});


/* ========================================
   모바일 좌우 스와이프
======================================== */

let touchStartX = 0;
let touchStartY = 0;
let swipeStarted = false;

modalImageArea.addEventListener("touchstart", event => {

    swipeStarted = false;

    if (event.touches.length !== 1) return;

    if (event.target.closest("button")) return;

    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;

    swipeStarted = true;

}, { passive: true });


modalImageArea.addEventListener("touchend", event => {

    if (!artModal.open || !swipeStarted) return;

    swipeStarted = false;

    const touchEndX =
        event.changedTouches[0].clientX;

    const touchEndY =
        event.changedTouches[0].clientY;

    const distanceX = touchEndX - touchStartX;
    const distanceY = touchEndY - touchStartY;

    if (
        Math.abs(distanceX) > 60 &&
        Math.abs(distanceX) > Math.abs(distanceY)
    ) {

        if (distanceX < 0) {

            moveArtwork(1);

        } else {

            moveArtwork(-1);
        }
    }

}, { passive: true });


modalImageArea.addEventListener("touchcancel", () => {

    swipeStarted = false;
});


/* ========================================
   정답 선택
======================================== */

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

    updateArtworkStatus();

    updatePagination();
}


/* ========================================
   정답 및 작품 해설 공개
======================================== */

function showAnswer(choice) {

    const artwork = currentArtwork;

    humanButton.disabled = true;
    aiButton.disabled = true;

    humanButton.classList.remove("selected");
    aiButton.classList.remove("selected");

    if (choice === "human") {

        humanButton.classList.add("selected");

    } else {

        aiButton.classList.add("selected");
    }

    answerResult.hidden = false;

    answerResult.classList.remove(
        "result-correct",
        "result-incorrect"
    );

    if (artwork.answer == null) {

        answerResult.innerHTML = `
            <h3>PREVIEW MODE</h3>

            <p>
                선택: ${choice.toUpperCase()}
            </p>

            <p>
                작품 정보가 아직 등록되지 않았습니다.
            </p>
        `;

    } else {

        const correct = choice === artwork.answer;

        modalTitle.textContent = artwork.title;

        answerResult.classList.add(
            correct
                ? "result-correct"
                : "result-incorrect"
        );

        answerResult.innerHTML = `
            <h3>
                ${correct ? "CORRECT." : "INCORRECT."}
            </h3>

            <p>
                정답: ${artwork.answer.toUpperCase()}
            </p>

            <p>
                창작자: ${artwork.artist}
            </p>

            ${artwork.year
                ? `<p>제작 연도: ${artwork.year}</p>`
                : ""}

            <p>
                ${artwork.description}
            </p>
        `;
    }

    updateArtworkStatus();
}


/* ========================================
   핵심 기능
   작품 액자 정답 / 오답 조명 효과
======================================== */

function updateArtworkStatus() {

    artWorks.forEach(artwork => {

        const artworkButton = document.querySelector(
            `.artwork[data-id="${artwork.id}"]`
        );

        if (!artworkButton) return;

        const label = artworkButton.querySelector(
            ".art-label small"
        );

        const choice = answers[artwork.id];

        artworkButton.classList.remove(
            "correct",
            "incorrect",
            "answered"
        );


        /* 아직 답변하지 않은 작품 */

        if (!choice) {

            if (label) {

                label.textContent = "UNKNOWN ARTIST";
            }

            return;
        }

        artworkButton.classList.add("answered");


        /* 정답 정보가 없는 작품 */

        if (artwork.answer == null) {

            if (label) {

                label.textContent = "VIEWED";
            }

            return;
        }


        /* 정답: 초록색 조명 */

        if (choice === artwork.answer) {

            artworkButton.classList.add("correct");

            if (label) {

                label.textContent = "CORRECT ✓";
            }

        } else {

            /* 오답: 빨간색 조명 */

            artworkButton.classList.add("incorrect");

            if (label) {

                label.textContent = "INCORRECT ×";
            }
        }
    });
}


/* ========================================
   관람 진행률
======================================== */

function updateProgress() {

    const completed = Object.keys(answers).length;

    progressText.textContent =
        `${completed} / ${artWorks.length}`;

    progressFill.style.width =
        `${completed / artWorks.length * 100}%`;
}


/* ========================================
   관람 결과 화면
======================================== */

document.getElementById("scoreButton")
    .addEventListener("click", () => {

        const completed = Object.keys(answers).length;

        const graded = artWorks.filter(
            artwork =>
                answers[artwork.id] &&
                artwork.answer != null
        );

        const correct = graded.filter(
            artwork =>
                answers[artwork.id] === artwork.answer
        ).length;

        const incorrect = graded.length - correct;

        const percentage = graded.length
            ? Math.round(correct / graded.length * 100) + "%"
            : "—";

        document.getElementById("scoreContent").innerHTML = `

            <p>YOUR ACCURACY</p>

            <div class="score-number">
                ${percentage}
            </div>

            <p>
                관람 완료: ${completed} / ${artWorks.length}
            </p>

            <p style="color: #47845b;">
                정답: ${correct}개
            </p>

            <p style="color: #b65c5c;">
                오답: ${incorrect}개
            </p>

            <p>
                ${completed === artWorks.length
                    ? "EXHIBITION COMPLETE."
                    : "CONTINUE EXPLORING."}
            </p>
        `;

        if (!scoreModal.open) {

            scoreModal.showModal();
        }
    });


/* ========================================
   팝업 닫기
======================================== */

document.getElementById("closeModal")
    .addEventListener("click", () => {

        artModal.close();
    });


document.getElementById("closeScore")
    .addEventListener("click", () => {

        scoreModal.close();
    });


artModal.addEventListener("click", event => {

    if (event.target === artModal) {

        artModal.close();
    }
});


scoreModal.addEventListener("click", event => {

    if (event.target === scoreModal) {

        scoreModal.close();
    }
});


/* ========================================
   마지막 작품의 전시 벽으로 복귀
======================================== */

artModal.addEventListener("close", () => {

    if (!currentArtwork) return;

    currentWall = currentArtwork.wall;

    updateWall();

    updateArtworkStatus();

    const artworkButton = document.querySelector(
        `.artwork[data-id="${currentArtwork.id}"]`
    );

    if (artworkButton) {

        artworkButton.focus({
            preventScroll: true
        });
    }
});


/* ========================================
   초기 실행
======================================== */

createGallery();

updateProgress();

updateArtworkStatus();


/* ========================================
   관람 기록 저장 및 복원
======================================== */

const savedArtAnswers =
    GalleryProgress.load("art");

artWorks.forEach(artwork => {

    const saved = savedArtAnswers[artwork.id];

    if (saved &&
        (saved.choice === "human" ||
         saved.choice === "ai")) {

        answers[artwork.id] = saved.choice;

    }

});

const originalArtUpdateProgress = updateProgress;

updateProgress = function () {

    originalArtUpdateProgress();

    GalleryProgress.save(
        "art",
        answers,
        artWorks
    );

};

updateProgress();
updateArtworkStatus();

/* 뒤로 가기 시 저장 기록 다시 불러오기 */

window.addEventListener("pageshow", event => {

    if (event.persisted) {
        window.location.reload();
    }

});
