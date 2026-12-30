const CONFIG = {
  babyName: "채운이",
  heroName: "우리 채운이의",

  // 돌잔치 일시 (한국 시간)
  eventDate: "2027-01-31T12:00:00+09:00",

  // 메인 사진
  mainPhoto: "./assets/images/main.jpg",

  // 성장 사진 갤러리
  gallery: [
    {
      src: "./assets/images/gallery01.jpg",
      caption: "처음 만난 날"
    },
    {
      src: "./assets/images/gallery02.jpg",
      caption: "함께한 100일"
    },
    {
      src: "./assets/images/gallery03.jpg",
      caption: "함께한 200일"
    },
    {
      src: "./assets/images/gallery04.jpg",
      caption: "함께한 300일"
    },
    {
      src: "./assets/images/gallery05.jpg",
      caption: "우리 가족, 그리고 첫돌"
    }
  ],

  // 배경음악
  bgm: "./assets/music/bgm.mp3",
  bgmVolume: 0.5,

  // 행사장 정보
  venue: {
    name: "더블트리 바이 힐튼 서울 판교 데메테르",
    mapName: "더블트리 바이 힐튼 서울 판교",
    address: "경기 성남시 분당구 백현로 26 1층",
    detail: "1층 Z룸",

    // 지도 연결 좌표
    latitude: 37.380665,
    longitude: 127.104064,

    // 대중교통 안내
    transit: "수인분당선 수내역 3번 출구 도보 22분\n버스 정류장 07038 백현교차로 도보 5분",

    // 주차 안내
    parking: "주차장 3시간 무료",

    // 지도 연결 URL (빈 값이면 자동 생성)
    kakaoUrl: "",
    naverUrl: "",
    tmapUrl: ""
  },

  // 카카오톡 직접 공유용 JavaScript 키
  kakaoJavaScriptKey: ""
};
