
document.addEventListener("DOMContentLoaded", () => {

    const aboutButton = document.getElementById("aboutButton");
    const aboutModal = document.getElementById("aboutModal");
    const closeButton = document.getElementById("closeButton");
    const enterButton = document.getElementById("enterButton");

    const roomCards = document.querySelectorAll(".room-card");
    const transition = document.getElementById("pageTransition");

    // 프로젝트 소개 열기
    aboutButton.addEventListener("click", () => {
        aboutModal.showModal();
    });

    // 프로젝트 소개 닫기
    closeButton.addEventListener("click", () => {
        aboutModal.close();
    });

    enterButton.addEventListener("click", () => {
        aboutModal.close();
    });

    // 소개 창 바깥 영역 클릭
    aboutModal.addEventListener("click", (event) => {
        if (event.target === aboutModal) {
            aboutModal.close();
        }
    });

    // 전시관 입장 애니메이션
    roomCards.forEach((card) => {

        card.addEventListener("click", (event) => {

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            event.preventDefault();

            const destination = card.href;

            transition.classList.add("active");

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            setTimeout(() => {
                window.location.href = destination;
            }, reducedMotion ? 0 : 450);

        });

    });

    // 뒤로 가기 시 화면 복구
    window.addEventListener("pageshow", () => {
        transition.classList.remove("active");
    });

});

