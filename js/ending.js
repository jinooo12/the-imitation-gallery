
const result = GalleryProgress.summary();

/* 관람 완료 여부 확인 */

if (!result.unlocked) {

    window.location.replace("index.html");

} else {

    initializeEnding();

}

function initializeEnding() {

    const accuracy =
        document.getElementById("accuracy");

    const correctText =
        document.getElementById("correctText");

    const artScore =
        document.getElementById("artScore");

    const literatureScore =
        document.getElementById("literatureScore");

    const restartButton =
        document.getElementById("restartButton");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* 점수 표시 */

    correctText.textContent =
        `${result.correct} / 24 CORRECT`;

    artScore.textContent =
        `${result.art.correct} / 12`;

    literatureScore.textContent =
        `${result.literature.correct} / 12`;

    /* 정답률 증가 애니메이션 */

    function animateAccuracy() {

        const target = result.accuracy;
        const duration = 1000;
        const start = performance.now();

        function frame(now) {

            const progress = Math.min(
                (now - start) / duration,
                1
            );

            const easing =
                1 - Math.pow(1 - progress, 3);

            accuracy.textContent =
                Math.round(target * easing);

            if (progress < 1) {

                requestAnimationFrame(frame);

            } else {

                accuracy.textContent = target;

            }
        }

        requestAnimationFrame(frame);
    }

    if (reducedMotion) {

        accuracy.textContent = result.accuracy;

    } else {

        setTimeout(animateAccuracy, 4000);

    }

    /* 처음부터 다시 관람 */

    restartButton.addEventListener("click", () => {

        const confirmed = confirm(
            "모든 관람 기록을 초기화하고 다시 시작하시겠습니까?"
        );

        if (!confirmed) return;

        GalleryProgress.reset();

        window.location.replace("index.html");

    });
}

