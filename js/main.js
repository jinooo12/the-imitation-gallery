/* =========================
   미술관 3초 인트로
========================= */

document.body.classList.add("intro-loading");

const backgroundImage = new Image();

let introStarted = false;

function startIntro() {

    if (introStarted) return;

    introStarted = true;

    setTimeout(() => {

        document.body.classList.remove(
            "intro-loading"
        );

    }, 3000);

}

backgroundImage.onload = startIntro;
backgroundImage.onerror = startIntro;

backgroundImage.src = "assets/images/gallery.png";

if (backgroundImage.complete) {
    startIntro();
}

/* =========================
   ABOUT 팝업
========================= */

const aboutButton = document.querySelector(".about-button");
const aboutModal = document.querySelector(".about-modal");
const closeButton = document.querySelector(".close-button");
const modalEnter = document.querySelector(".modal-enter");

aboutButton?.addEventListener("click", () => {
    aboutModal?.showModal();
});

closeButton?.addEventListener("click", () => {
    aboutModal?.close();
});

modalEnter?.addEventListener("click", () => {
    aboutModal?.close();
});

aboutModal?.addEventListener("click", (event) => {

    if (event.target === aboutModal) {
        aboutModal.close();
    }

});

/* =========================
   전시관 이동 애니메이션
========================= */

const roomCards = document.querySelectorAll(".room-card");
const pageTransition = document.querySelector(".page-transition");

roomCards.forEach(card => {

    card.addEventListener("click", (event) => {

        event.preventDefault();

        const destination = card.getAttribute("href");

        pageTransition?.classList.add("active");

        setTimeout(() => {

            window.location.href = destination;

        }, 450);

    });

});

/* 뒤로 가기 대응 */

window.addEventListener("pageshow", () => {

    pageTransition?.classList.remove("active");

});


/* ========================================
   통합 관람 진행률 및 엔딩
======================================== */

const finalEntrance =
    document.createElement("div");

finalEntrance.className = "final-entrance";

finalEntrance.innerHTML = `
    <a href="ending.html"
       class="final-button"
       id="finalButton">

        <span id="finalLabel">
            FINAL EXHIBITION
        </span>

        <span id="finalProgress">
            0 / 24
        </span>

    </a>

    <p id="finalGuide">
        모든 작품을 판별하면 입장할 수 있습니다.
    </p>
`;

document.querySelector(".exhibitions")
    .appendChild(finalEntrance);

const finalButton =
    document.getElementById("finalButton");

function updateGalleryProgress() {

    const result = GalleryProgress.summary();

    const artCount = document.querySelector(
        'a[href="art.html"] .room-count'
    );

    const literatureCount = document.querySelector(
        'a[href="literature.html"] .room-count'
    );

    if (artCount) {

        artCount.textContent =
            `${result.art.completed} / 12 WORKS`;

    }

    if (literatureCount) {

        literatureCount.textContent =
            `${result.literature.completed} / 12 WORKS`;

    }

    document.getElementById("finalProgress")
        .textContent =
            `${result.completed} / 24`;

    finalButton.classList.toggle(
        "unlocked",
        result.unlocked
    );

    finalButton.setAttribute(
        "aria-disabled",
        String(!result.unlocked)
    );

    document.getElementById("finalLabel")
        .textContent = result.unlocked
            ? "ENTER FINAL EXHIBITION ↗"
            : "FINAL EXHIBITION";

    document.getElementById("finalGuide")
        .textContent = result.unlocked
            ? "마지막 전시 공간이 열렸습니다."
            : "모든 작품을 판별하면 입장할 수 있습니다.";

}

finalButton.addEventListener("click", event => {

    event.preventDefault();

    if (!GalleryProgress.summary().unlocked) {
        return;
    }

    pageTransition?.classList.add("active");

    setTimeout(() => {

        window.location.href = "ending.html";

    }, 450);

});

window.addEventListener(
    "pageshow",
    updateGalleryProgress
);

window.addEventListener(
    "storage",
    updateGalleryProgress
);

updateGalleryProgress();

