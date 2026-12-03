
const musicColors = [
  "#89988d",
  "#c1aa8a",
  "#929ba5",
  "#b28c7d",
  "#58646b",
  "#b8b19d",
  "#9e9385",
  "#c8b9a3",
  "#7c929b",
  "#a99b86",
  "#927d77",
  "#a6b0a1"
];

const musicWorks = Array.from(
  { length: 12 },
  (_, index) => {

    const id = index + 1;
    const number = String(id).padStart(2, "0");

    return {
      id: id,

      title: `테스트 음악 ${number}`,

      artist: "아티스트 미정",

      answer: [
        "ai",
        "human",
        "human",
        "ai",
        "human",
        "ai",
        "human",
        "ai",
        "ai",
        "human",
        "ai",
        "human"
      ][index],

      description:
        "현재는 음악관 기능 확인을 위한 임시 작품입니다.",

      audio: `assets/music/track${number}.mp3`,

      color: musicColors[index],

      duration: 30,

      demo: true
    };

  }
);
