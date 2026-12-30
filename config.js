const CONFIG = {
  babyName: "채운이",
  heroName: "우리 채운이의",
  eventDate: "2027-01-31T12:00:00+09:00", // KST

  mainPhoto: "./assets/images/main.jpg",
  gallery: [
    { src: "./assets/images/gallery01.jpg", caption: "처음 만난 날" },
    { src: "./assets/images/gallery02.jpg", caption: "조금씩 자라나는 너" },
    { src: "./assets/images/gallery03.jpg", caption: "너의 웃음이 선물인 하루" },
    { src: "./assets/images/gallery04.jpg", caption: "어느덧 첫 번째 생일" }
  ],
  bgm: "./assets/music/bgm.mp3",
  bgmVolume: 0.5,

  venue: {
    name: "예시 장소 · 서울시청",
    mapName: "서울시청",
    address: "서울특별시 중구 세종대로 110",
    detail: "실제 돌잔치 장소로 교체해 주세요.",
    latitude: 37.5663,
    longitude: 126.9779,
    transit: "예시: 지하철 시청역 인근",
    parking: "예시: 주차 가능 여부와 무료 주차 시간을 입력해 주세요.",
    kakaoUrl: "", // Optional: HTTPS place link
    naverUrl: "", // Optional: HTTPS place link
    tmapUrl: ""   // Recommended: TMAP place share link
  },

  // 카카오 Developers의 JavaScript 키만 입력하세요. (REST/Admin 키 금지)
  kakaoJavaScriptKey: ""
};
