(() => {
  "use strict";
  const C = CONFIG;
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  const pad = n => String(n).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pageUrl = new URL(location.href);
  pageUrl.hash = "";
  pageUrl.search = "";
  pageUrl.pathname = pageUrl.pathname.replace(/\/index\.html$/i, "/");
  const shareUrl = pageUrl.href;

  let toastTimer;
  function toast(message) {
    text("toast", message);
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $("toast").hidden = true; }, 2600);
  }

  function setPhoto(img, src) {
    img.style.opacity = "0";
    img.onload = () => { img.style.opacity = "1"; };
    img.onerror = () => { img.style.opacity = "0"; };
    if (src) img.src = src;
    else img.removeAttribute("src");
    if (img.complete && img.naturalWidth) img.style.opacity = "1";
  }

  text("heroName", C.heroName || C.babyName);
  document.title = `${C.babyName}의 첫돌에 초대합니다`;
  setPhoto($("mainPhoto"), C.mainPhoto);

  // Calendar and countdown (Korea Standard Time)
  const offset = 9 * 3600000;
  const dayMs = 86400000;
  const eventMs = new Date(C.eventDate).getTime();
  const weekdays = "일월화수목금토";
  const enDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  function renderSchedule() {
    if (!Number.isFinite(eventMs)) {
      text("eventDateText", "행사 날짜를 확인해 주세요.");
      return;
    }
    const date = new Date(eventMs + offset);
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    const w = date.getUTCDay();
    const h = date.getUTCHours();
    const min = date.getUTCMinutes();
    const time = `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시${min ? ` ${min}분` : ""}`;
    text("heroDate", `${y}. ${pad(m)}. ${pad(d)}. ${enDays[w]}`);
    text("heroTime", time);
    text("eventDateText", `${y}년 ${m}월 ${d}일 (${weekdays[w]}) ${time}`);
    text("calendarTitle", `${y}년 ${m}월`);

    const grid = $("calendarGrid");
    function cell(value, className = "") {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = value;
      grid.append(span);
      return span;
    }
    [...weekdays].forEach((v, i) => cell(v, `weekday ${i === 0 ? "sun" : i === 6 ? "sat" : ""}`));
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    for (let i = 0; i < first; i++) cell("");
    for (let i = 1; i <= last; i++) {
      const weekday = (first + i - 1) % 7;
      const cls = i === d ? "event-day" : weekday === 0 ? "sun" : weekday === 6 ? "sat" : "";
      const span = cell(i, cls);
      if (i === d) span.setAttribute("aria-label", `${i}일, 돌잔치 날짜`);
    }
  }

  function updateCountdown() {
    if (!Number.isFinite(eventMs)) return;
    const now = Date.now();
    const dday = Math.floor((eventMs + offset) / dayMs) - Math.floor((now + offset) / dayMs);
    const left = Math.max(0, Math.ceil((eventMs - now) / 1000));
    text("ddayText", now >= eventMs ? "함께해 주셔서 감사합니다." : dday === 0 ? "D-DAY · 오늘은 첫돌입니다!" : `${C.babyName}의 첫돌까지 D-${dday}`);
    text("days", pad(Math.floor(left / 86400)));
    text("hours", pad(Math.floor(left / 3600) % 24));
    text("minutes", pad(Math.floor(left / 60) % 60));
    text("seconds", pad(left % 60));
  }
  renderSchedule();
  updateCountdown();
  if (eventMs > Date.now()) setInterval(updateCountdown, 1000);
  document.addEventListener("visibilitychange", updateCountdown);

  // Swipe gallery and full-screen photo viewer
  const photos = C.gallery.length ? C.gallery : [{ src: "", caption: "사진 준비 중" }];
  const track = $("galleryTrack");
  const dots = $("galleryDots");
  const dialog = $("lightbox");
  let active = 0;
  let lightIndex = 0;
  let previousFocus;
  let touchX = 0, touchY = 0;

  function selectSlide(i) {
    active = Math.max(0, Math.min(photos.length - 1, i));
    [...dots.children].forEach((dot, n) => dot.setAttribute("aria-current", String(n === active)));
    text("galleryCaption", photos[active].caption);
    $("prevPhoto").disabled = active === 0;
    $("nextPhoto").disabled = active === photos.length - 1;
  }
  function goTo(i) {
    selectSlide(i);
    track.scrollTo({ left: track.clientWidth * active, behavior: reduced ? "auto" : "smooth" });
  }
  function showLight(i) {
    lightIndex = Math.max(0, Math.min(photos.length - 1, i));
    const photo = photos[lightIndex];
    $("lightPhoto").alt = photo.caption;
    setPhoto($("lightPhoto"), photo.src);
    text("lightCaption", `${lightIndex + 1} / ${photos.length}  ·  ${photo.caption}`);
    $("lightPrev").disabled = lightIndex === 0;
    $("lightNext").disabled = lightIndex === photos.length - 1;
  }
  function openLight(i) {
    previousFocus = document.activeElement;
    showLight(i);
    document.body.classList.add("modal-open");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    $("closeLightbox").focus();
  }
  function finishLight() {
    document.body.classList.remove("modal-open");
    goTo(lightIndex);
    if (previousFocus) previousFocus.focus({ preventScroll: true });
  }
  function closeLight() {
    if (typeof dialog.close === "function") dialog.close();
    else { dialog.removeAttribute("open"); finishLight(); }
  }
  photos.forEach((photo, i) => {
    const slide = document.createElement("button");
    slide.type = "button";
    slide.className = "gallery-slide photo-frame";
    slide.setAttribute("aria-label", `${i + 1}번 사진 보기`);
    const placeholder = document.createElement("span");
    placeholder.className = "placeholder";
    placeholder.textContent = `PHOTO ${pad(i + 1)}`;
    const img = document.createElement("img");
    img.alt = photo.caption;
    img.loading = "lazy";
    img.decoding = "async";
    slide.append(placeholder, img);
    track.append(slide);
    setPhoto(img, photo.src);
    slide.addEventListener("click", () => openLight(i));
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", `${i + 1}번 사진 보기`);
    dot.addEventListener("click", () => goTo(i));
    dots.append(dot);
  });
  selectSlide(0);
  track.addEventListener("scroll", () => {
    if (track.clientWidth) selectSlide(Math.round(track.scrollLeft / track.clientWidth));
  }, { passive: true });
  $("prevPhoto").onclick = () => goTo(active - 1);
  $("nextPhoto").onclick = () => goTo(active + 1);
  $("lightPrev").onclick = () => showLight(lightIndex - 1);
  $("lightNext").onclick = () => showLight(lightIndex + 1);
  $("closeLightbox").onclick = closeLight;
  dialog.addEventListener("close", finishLight);
  document.addEventListener("keydown", e => {
    if (!dialog.hasAttribute("open")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); showLight(lightIndex - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); showLight(lightIndex + 1); }
    if (e.key === "Escape" && typeof dialog.close !== "function") closeLight();
  });
  $("lightStage").addEventListener("touchstart", e => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });
  $("lightStage").addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showLight(lightIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Clipboard with fallback for in-app browsers
  async function copy(value, message) {
    try {
      await navigator.clipboard.writeText(value);
      toast(message);
      return;
    } catch (_) {}
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;left:0;top:0;opacity:0;";
    document.body.append(area);
    area.select();
    area.setSelectionRange(0, value.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) {}
    area.remove();
    if (ok) toast(message);
    else window.prompt("아래 내용을 직접 복사해 주세요.", value);
  }
  $("copyUrl").onclick = () => copy(shareUrl, "초대장 링크를 복사했어요.");

  // Venue and map links
  const V = C.venue;
  text("venueName", V.name);
  text("venueAddress", V.address);
  text("venueDetail", V.detail);
  text("transitInfo", V.transit);
  text("parkingInfo", V.parking);
  $("copyAddress").onclick = () => copy(V.address, "주소를 복사했어요.");
  const place = encodeURIComponent(V.mapName || V.name);
  const validCoords = Number.isFinite(V.latitude) && Number.isFinite(V.longitude) && Math.abs(V.latitude) <= 90 && Math.abs(V.longitude) <= 180;
  $("kakaoMap").href = V.kakaoUrl || (validCoords ? `https://map.kakao.com/link/to/${place},${V.latitude},${V.longitude}` : `https://map.kakao.com/link/search/${place}`);
  $("naverMap").href = V.naverUrl || `https://map.naver.com/p/search/${encodeURIComponent(V.address || V.name)}`;
  const tmap = $("tmap");
  if (V.tmapUrl) {
    tmap.href = V.tmapUrl;
    tmap.target = "_blank";
    tmap.rel = "noopener noreferrer";
  } else {
    tmap.href = validCoords ? `tmap://route?goalname=${place}&goalx=${V.longitude}&goaly=${V.latitude}` : "#";
    tmap.onclick = e => {
      if (!validCoords || !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        e.preventDefault();
        toast("티맵은 스마트폰에서 이용해 주세요.");
      } else toast("앱이 열리지 않으면 주소를 복사해 검색해 주세요.");
    };
  }

  // Music starts only after a user's tap
  const audio = $("bgm");
  if (C.bgm) audio.src = C.bgm;
  audio.volume = Math.min(1, Math.max(0, C.bgmVolume ?? 0.5));
  function musicState() {
    const playing = !audio.paused;
    $("musicBtn").setAttribute("aria-pressed", String(playing));
    text("musicLabel", playing ? "음악 끄기" : "음악 켜기");
  }
  audio.addEventListener("play", musicState);
  audio.addEventListener("pause", musicState);
  audio.addEventListener("error", musicState);
  $("musicBtn").onclick = async () => {
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); }
    catch (_) { toast("음악 파일을 확인해 주세요."); musicState(); }
  };

  // Kakao Share SDK (optional); URL sharing works without a key
  let kakaoReady = false;
  if (C.kakaoJavaScriptKey) {
    const sdk = document.createElement("script");
    sdk.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
    sdk.integrity = "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";
    sdk.crossOrigin = "anonymous";
    sdk.onload = () => {
      try {
        if (!Kakao.isInitialized()) Kakao.init(C.kakaoJavaScriptKey);
        kakaoReady = Kakao.isInitialized();
      } catch (_) {}
      if (kakaoReady) text("shareKakao", "카카오톡으로 공유하기");
    };
    document.head.append(sdk);
  }
  text("shareKakao", "공유하기 (카카오톡 등)");
  $("shareKakao").onclick = async () => {
    if (kakaoReady) {
      try {
        await Kakao.Share.sendScrap({ requestUrl: shareUrl });
        return;
      } catch (_) { await copy(shareUrl, "카카오톡 공유가 어려워 링크를 복사합니다."); return; }
    }
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: shareUrl }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    await copy(shareUrl, "링크를 복사해 카카오톡에 붙여넣어 주세요.");
  };

  // Reveal only when the section approaches the viewport
  if (!reduced && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("will-reveal");
        observer.observe(el);
      }
    });
  }
})();
