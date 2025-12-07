// app.js

const API_KEY = "fcf39283dbd80b3341f02d3b6f401f43"; 
const DEFAULT_CITY = "Seoul"; // 우리 카페 위치 기준 도시

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const currentWeatherBox = document.getElementById("currentWeather");
const errorBox = document.getElementById("errorBox");
const todayDate = document.getElementById("todayDate");
const cafeMessage = document.getElementById("cafeMessage");
const menuRecommend = document.getElementById("menuRecommend");
const soundToggle = document.getElementById("soundToggle");
const bgSound = document.getElementById("bgSound");

let soundOn = false;

// 오늘 날짜 표시
function setTodayDate() {
  const now = new Date();
  const formatted = now.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  todayDate.textContent = formatted;
}

// 에러 메시지 표시
function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

// 날씨 가져오기
async function fetchWeather(cityName) {
  clearError();
  currentWeatherBox.innerHTML = `<p class="placeholder">날씨 정보를 불러오는 중입니다...</p>`;

  try {
    const url =
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        cityName
      )}&appid=${API_KEY}&units=metric&lang=kr`;

    console.log("요청 URL:", url);

    const res = await fetch(url);

    if (!res.ok) {
      throw new Error("도시를 찾을 수 없어요. 이름을 다시 확인해 주세요.");
    }

    const data = await res.json();
    renderCurrentWeather(data);
    updateCafeContent(data);
  } catch (err) {
    currentWeatherBox.innerHTML = `<p class="placeholder">날씨 정보를 불러오지 못했습니다.</p>`;
    showError(err.message);
    console.error(err);
  }
}

// 현재 날씨 렌더링
function renderCurrentWeather(data) {
  const city = data.name;
  const temp = Math.round(data.main.temp);
  const feelsLike = Math.round(data.main.feels_like);
  const desc = data.weather[0].description;
  const main = data.weather[0].main; // Clear, Clouds, Rain, Snow ...
  const iconCode = data.weather[0].icon; // 01d, 02n ...
  const humidity = data.main.humidity;
  const wind = data.wind.speed;

  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  currentWeatherBox.innerHTML = `
    <h2>${city}의 현재 날씨</h2>
    <div class="temp-row">
      <img src="${iconUrl}" alt="${desc}" />
      <div>
        <div class="current-temp">${temp}°C</div>
        <div class="feels-like">체감온도 ${feelsLike}°C</div>
      </div>
    </div>
    <div class="weather-desc">${desc}</div>
    <div class="weather-extra">
      <span>습도 ${humidity}%</span>
      <span>풍속 ${wind} m/s</span>
    </div>
  `;

  const isNight = iconCode.endsWith("n"); // d / n 기준

  applyThemeByWeather(main, isNight);
}

// 날씨에 따라 카페 문구 + 메뉴 추천
function updateCafeContent(data) {
  const main = data.weather[0].main; // Clear, Clouds, Rain, Snow ...
  const temp = data.main.temp;

  let message = "";
  let menu = "";

  if (main === "Rain" || main === "Drizzle" || main === "Thunderstorm") {
    message = "비 오는 날, 카페 Cloudy에서 창밖을 보며 쉬어가세요.";
    menu = "따뜻한 카페라테나 허니 레몬티 한 잔 어떠세요?";
  } else if (main === "Snow") {
    message = "눈이 내려요. 포근한 공간에서 따뜻하게 머물다 가세요.";
    menu = "핫초코와 크림이 올라간 디저트를 추천합니다.";
  } else if (main === "Clear") {
    if (temp >= 25) {
      message = "햇살 가득한 날, 시원한 창가 자리가 준비되어 있어요.";
      menu = "아이스 아메리카노 또는 과일 에이드가 잘 어울려요.";
    } else {
      message = "날씨가 맑고 선선하네요. 가볍게 산책 후 들르셔도 좋아요.";
      menu = "따뜻한 드립 커피와 구운 스콘을 추천합니다.";
    }
  } else if (main === "Clouds") {
    message = "구름 낀 잔잔한 날, 책 읽기 좋은 카페 Cloudy입니다.";
    menu = "부드러운 라떼와 치즈케이크 한 조각 어떠세요?";
  } else {
    message = "오늘도 카페 Cloudy에서 편안한 시간을 보내세요.";
    menu = "취향에 맞는 메뉴를 바리스타에게 추천 받아보세요.";
  }

  cafeMessage.textContent = message;
  menuRecommend.textContent = menu;
}

// 날씨에 따라 테마(배경/사운드) 바꾸는 자리 (지금은 배경만 간단하게)
function applyThemeByWeather(main, isNight) {
  document.body.classList.remove(
    "theme-clear",
    "theme-rain",
    "theme-clouds",
    "theme-snow",
    "theme-night"
  );

  let className = "theme-clear";

  if (main === "Rain" || main === "Drizzle" || main === "Thunderstorm") {
    className = "theme-rain";
  } else if (main === "Clouds") {
    className = "theme-clouds";
  } else if (main === "Snow") {
    className = "theme-snow";
  } else {
    className = "theme-clear";
  }

  document.body.classList.add(className);

  if (isNight) {
    document.body.classList.add("theme-night");
  }

  // 🔜 여기서 나중에 날씨별 사운드도 연결하면 됨
  // updateSoundByWeather(className, isNight);
}


// 사운드 토글 (지금은 src 아직 안 넣었으니 동작만 잡아두기)
soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;

  if (soundOn) {
    soundToggle.textContent = "사운드: ON";
    // bgSound.src = "assets/rain.mp3" 등으로 나중에 연결
    // bgSound.play();
  } else {
    soundToggle.textContent = "사운드: OFF";
    bgSound.pause();
  }
});

// 검색 폼 이벤트
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = cityInput.value.trim();

  if (value === "") {
    fetchWeather(DEFAULT_CITY);
  } else {
    fetchWeather(value);
  }
});

// 초기 실행
setTodayDate();
fetchWeather(DEFAULT_CITY);
