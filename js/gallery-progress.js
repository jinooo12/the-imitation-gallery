
const GalleryProgress = (() => {

    const KEY = "tig-gallery-progress-v1";

    function read() {
        try {
            return JSON.parse(localStorage.getItem(KEY)) || {};
        } catch {
            return {};
        }
    }

    function load(room) {
        return read()[room] || {};
    }

    function save(room, answers, works) {

        const data = read();
        const records = {};

        works.forEach(work => {

            const result = answers[work.id];

            if (!result) return;

            const choice = typeof result === "string"
                ? result
                : result.choice;

            if (choice !== "human" && choice !== "ai") return;

            records[work.id] = {
                choice: choice,
                correct: choice === work.answer
            };

        });

        data[room] = records;

        try {
            localStorage.setItem(KEY, JSON.stringify(data));
        } catch {
            alert("관람 기록을 저장할 수 없습니다.");
        }
    }

    function score(room) {

        const records = Object.values(load(room));

        return {
            completed: records.length,
            correct: records.filter(r => r.correct).length,
            total: 12
        };
    }

    function summary() {

        const art = score("art");
        const literature = score("literature");

        const completed =
            art.completed + literature.completed;

        const correct =
            art.correct + literature.correct;

        return {
            art,
            literature,
            completed,
            correct,
            total: 24,
            accuracy: Math.round(correct / 24 * 100),
            unlocked:
                art.completed === 12 &&
                literature.completed === 12
        };
    }

    function reset() {
        localStorage.removeItem(KEY);
    }

    return {
        load,
        save,
        score,
        summary,
        reset
    };

})();

