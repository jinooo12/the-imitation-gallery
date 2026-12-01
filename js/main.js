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
