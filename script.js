/* =====================================================
   WEATHER PRO X
   script.js - Part 1/4
=====================================================*/

// ===========================
// ELEMENTS
// ===========================

const loader = document.getElementById("loader");

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const suggestions = document.getElementById("suggestions");

const cityName = document.getElementById("cityName");
const dateText = document.getElementById("date");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feelsLike");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");
const uvIndex = document.getElementById("uvIndex");
const rainChance = document.getElementById("rainChance");

const hourlyForecast = document.getElementById("hourlyForecast");
const forecastCards = document.getElementById("forecastCards");

// ===========================
// API
// ===========================

const GEO_API =
"https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
"https://api.open-meteo.com/v1/forecast";

// ===========================
// LOADER
// ===========================

window.addEventListener("load", () => {

    setTimeout(() => {

        loader.style.opacity = "0";
        loader.style.visibility = "hidden";
        loader.style.transition = "0.5s";

    },1000);

    updateDate();

    searchCity("Lucknow");

});

// ===========================
// DATE
// ===========================

function updateDate(){

    const today=new Date();

    dateText.textContent=today.toLocaleDateString("en-US",{

        weekday:"long",

        day:"numeric",

        month:"long",

        year:"numeric"

    });

}

// ===========================
// SEARCH BUTTON
// ===========================

searchBtn.onclick=()=>{

    const city=cityInput.value.trim();

    if(city){

        searchCity(city);

    }

};

cityInput.addEventListener("keydown",(e)=>{

    if(e.key==="Enter"){

        searchBtn.click();

    }

});

// ===========================
// SEARCH CITY
// ===========================

async function searchCity(city){

    try{

        const response=await fetch(

`${GEO_API}?name=${encodeURIComponent(city)}&count=8&language=en&format=json`

        );

        const data=await response.json();

        if(!data.results){

            alert("City not found");

            return;

        }

        const place=data.results[0];

        cityName.textContent=
`${place.name}, ${place.country}`;

      getWeather(
    place.latitude,
    place.longitude
);

updateMap(
    place.latitude,
    place.longitude,
    `${place.name}, ${place.country}`
);

    }

    catch(err){

        console.log(err);

        alert("Unable to search city.");

    }

}

// ===========================
// LIVE SEARCH
// ===========================

let typingTimer;

cityInput.addEventListener("input",()=>{

    clearTimeout(typingTimer);

    const value=cityInput.value.trim();

    if(value.length<2){

        suggestions.style.display="none";

        return;

    }

    typingTimer=setTimeout(()=>{

        loadSuggestions(value);

    },300);

});

async function loadSuggestions(query){

    console.log("loadSuggestions:", query);

    try{

        const response=await fetch(

`${GEO_API}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`

        );

        const data=await response.json();

        suggestions.innerHTML="";

        if(!data.results){

            suggestions.style.display="none";

            return;

        }

        data.results.forEach(city=>{

            const div=document.createElement("div");

            div.className="suggestion";

            div.innerHTML=`
            <strong>${city.name}</strong><br>
            <small>${city.admin1||""}, ${city.country}</small>
            `;

           div.onclick=()=>{

    cityInput.value=city.name;

    suggestions.style.display="none";

    cityName.textContent=
`${city.name}, ${city.country}`;

    getWeather(
        city.latitude,
        city.longitude
    );

    updateMap(
        city.latitude,
        city.longitude,
        `${city.name}, ${city.country}`
    );

};

            suggestions.appendChild(div);

        });

        suggestions.style.display="block";

    }

    catch(error){

        console.log(error);

    }

}

document.addEventListener("click",(e)=>{

    if(!e.target.closest(".search-container")){

        suggestions.style.display="none";

    }

});

// ===========================
// CURRENT LOCATION
// ===========================

locationBtn.onclick=()=>{

    if(!navigator.geolocation){

        alert("Geolocation not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        async(position)=>{

           getWeather(
    position.coords.latitude,
    position.coords.longitude
);

updateMap(
    position.coords.latitude,
    position.coords.longitude,
    "My Location"
);

        },

        ()=>{

            alert("Unable to get location.");

        }

    );

};

// ========= END OF PART 1 =========// =====================================================
// PART 2A
// LIVE WEATHER
// =====================================================

async function getWeather(latitude, longitude) {

    try {

        const url =
`${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,pressure_msl,visibility,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=auto`;

        const response = await fetch(url);

        const data = await response.json();

        displayCurrentWeather(data.current);

displayHourlyForecast(data.hourly);

displayDailyForecast(data.daily);

displaySunInfo(data.daily);

drawTemperatureChart(data.hourly);

changeBackground(data.current.weather_code);

updateMap(
    latitude,
    longitude,
    cityName.textContent
);

getAirQuality(latitude, longitude);

    } catch (error) {

        console.error(error);

        alert("Unable to load weather.");

    }

}
// =====================================================
// CURRENT WEATHER
// =====================================================

function displayCurrentWeather(current){

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    feelsLike.textContent =
        `Feels Like ${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    wind.textContent =
        `${current.wind_speed_10m} km/h`;

    pressure.textContent =
        `${current.pressure_msl} hPa`;

    visibility.textContent =
        `${(current.visibility/1000).toFixed(1)} km`;

    rainChance.textContent =
        `${current.precipitation} mm`;

    uvIndex.textContent = "--";

    description.textContent =
        weatherText(current.weather_code);

    weatherIcon.src =
    getWeatherIcon(current.weather_code,current.is_day);	

}

// =====================================================
// WEATHER TEXT
// =====================================================

function weatherText(code){

    const weather = {

        0:"Clear Sky",

        1:"Mainly Clear",

        2:"Partly Cloudy",

        3:"Overcast",

        45:"Fog",

        48:"Depositing Rime Fog",

        51:"Light Drizzle",

        53:"Moderate Drizzle",

        55:"Heavy Drizzle",

        56:"Light Freezing Drizzle",

        57:"Heavy Freezing Drizzle",

        61:"Light Rain",

        63:"Moderate Rain",

        65:"Heavy Rain",

        66:"Light Freezing Rain",

        67:"Heavy Freezing Rain",

        71:"Light Snow",

        73:"Moderate Snow",

        75:"Heavy Snow",

        77:"Snow Grains",

        80:"Light Rain Showers",

        81:"Moderate Rain Showers",

        82:"Violent Rain Showers",

        85:"Light Snow Showers",

        86:"Heavy Snow Showers",

        95:"Thunderstorm",

        96:"Thunderstorm with Hail",

        99:"Severe Thunderstorm with Hail"

    };

    return weather[code] || "Unknown";

}
// =====================================================
// WEATHER ICON
// =====================================================

function getWeatherIcon(code,isDay){

    if(code===0){

        return isDay
        ? "https://openweathermap.org/img/wn/01d@4x.png"
        : "https://openweathermap.org/img/wn/01n@4x.png";

    }

    if(code<=3){

        return isDay
        ? "https://openweathermap.org/img/wn/02d@4x.png"
        : "https://openweathermap.org/img/wn/02n@4x.png";

    }

    if(code>=45 && code<=48){

        return "https://openweathermap.org/img/wn/50d@4x.png";

    }

    if(code>=51 && code<=65){

        return "https://openweathermap.org/img/wn/10d@4x.png";

    }

    if(code>=71 && code<=75){

        return "https://openweathermap.org/img/wn/13d@4x.png";

    }

    if(code>=80 && code<=82){

        return "https://openweathermap.org/img/wn/09d@4x.png";

    }

    if(code>=95){

        return "https://openweathermap.org/img/wn/11d@4x.png";

    }

    return "https://openweathermap.org/img/wn/03d@4x.png";

}// =====================================================
// PART 2B
// PREMIUM FORECASTS
// =====================================================

function displayHourlyForecast(hourly){

    hourlyForecast.innerHTML="";

    for(let i=0;i<12;i++){

        const card=document.createElement("div");

        card.className="hour-card";

        const hour=new Date();

        hour.setHours(hour.getHours()+i);

        card.innerHTML=`

            <h3>${hour.toLocaleTimeString([],{
                hour:"numeric"
            })}</h3>

           <img src="${getWeatherIcon(hourly.weather_code[i],true)}">

            <div class="temp">
                ${Math.round(hourly.temperature_2m[i])}°
            </div>

            <small>
                💧 ${hourly.precipitation_probability[i]}%
            </small>

        `;

        hourlyForecast.appendChild(card);

    }

}

// =====================================================

function displayDailyForecast(daily){

    forecastCards.innerHTML="";

    for(let i=0;i<daily.time.length;i++){

        const day=new Date(daily.time[i]);

        const card=document.createElement("div");

        card.className="forecast-card";

        card.innerHTML=`

            <div class="forecast-day">

                ${day.toLocaleDateString("en-US",{
                    weekday:"long"
                })}

            </div>

            <img src="${getWeatherIcon(daily.weather_code[i],true)}">

            <div>

                ${weatherText(daily.weather_code[i])}

                <div class="temp-bar">

                    <div class="temp-fill"
                    style="width:${45+i*5}%"></div>

                </div>

            </div>

            <div class="forecast-temp">

                ${Math.round(daily.temperature_2m_max[i])}°
                /
                ${Math.round(daily.temperature_2m_min[i])}°

            </div>

        `;

        forecastCards.appendChild(card);

    }

}
function displayDailyForecast(daily){

    forecastCards.innerHTML="";

    for(let i=0;i<daily.time.length;i++){

        const day=new Date(daily.time[i]);

        const card=document.createElement("div");

        card.className="forecast-card";

        card.innerHTML=`

            <div class="forecast-day">

                ${day.toLocaleDateString("en-US",{
                    weekday:"long"
                })}

            </div>

            <img src="${getWeatherIcon(daily.weather_code[i],true)}">

            <div>

                ${weatherText(daily.weather_code[i])}

                <div class="temp-bar">

                    <div class="temp-fill"
                    style="width:${45+i*5}%"></div>

                </div>

            </div>

            <div class="forecast-temp">

                ${Math.round(daily.temperature_2m_max[i])}°
                /
                ${Math.round(daily.temperature_2m_min[i])}°

            </div>

        `;

        forecastCards.appendChild(card);

    }

}

// =============================
// SUNRISE & SUNSET
// =============================

function displaySunInfo(daily){

    const sunrise = new Date(daily.sunrise[0]);
    const sunset = new Date(daily.sunset[0]);

    document.getElementById("sunrise").textContent =
        "🌅 Sunrise: " +
        sunrise.toLocaleTimeString([],{
            hour:"2-digit",
            minute:"2-digit"
        });

    document.getElementById("sunset").textContent =
        "🌇 Sunset: " +
        sunset.toLocaleTimeString([],{
            hour:"2-digit",
            minute:"2-digit"
        });

}async function getAirQuality(latitude, longitude){

    try{

        const response = await fetch(
`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10`
        );

        const data = await response.json();

        const aqi = data.current.us_aqi;
        const pm25 = data.current.pm2_5;
        const pm10 = data.current.pm10;

        let status = "🟢 Good";

        if(aqi > 50) status = "🟡 Moderate";
        if(aqi > 100) status = "🟠 Unhealthy";
        if(aqi > 150) status = "🔴 Very Unhealthy";

        document.getElementById("airQuality").innerHTML = `
            AQI: <b>${aqi}</b><br>
            PM2.5: ${pm25} µg/m³<br>
            PM10: ${pm10} µg/m³<br>
            ${status}
        `;

    }catch(error){

        document.getElementById("airQuality").textContent =
        "Air Quality Unavailable";

    }

}


// =====================================================
// DYNAMIC BACKGROUND
// =====================================================

function changeBackground(code){

    const bg=document.querySelector(".background");

    if(code===0){

        bg.style.background=
        "linear-gradient(135deg,#2b7cff,#53c8ff,#9de8ff)";

    }

    else if(code>=51 && code<=82){

        bg.style.background=
        "linear-gradient(135deg,#304352,#4b6cb7,#182848)";	

    }

    else if(code>=95){

        bg.style.background=
        "linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)";

    }

    else if(code>=71){

        bg.style.background=
        "linear-gradient(135deg,#dbeafe,#bcdcff,#eaf6ff)";

    }

    else{

        bg.style.background=
        "linear-gradient(135deg,#091428,#1b3358,#0d5c63)";

    }

}// ======================================
// LEAFLET MAP
// ======================================

let map;
let marker;

function updateMap(latitude, longitude, city = "Selected Location") {

    if (!map) {

        map = L.map("weatherMap").setView([latitude, longitude], 10);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(map);

        marker = L.marker([latitude, longitude]).addTo(map);

    } else {

        map.setView([latitude, longitude], 10);

        marker.setLatLng([latitude, longitude]);

    }

    marker.bindPopup(`<b>${city}</b>`).openPopup();

    // Fix map size if hidden during load
    setTimeout(() => map.invalidateSize(), 200);
}let temperatureChart;

function drawTemperatureChart(hourly){

    const ctx = document.getElementById("temperatureChart").getContext("2d");

    const labels = hourly.time.slice(0,24).map(time=>{
        return new Date(time).toLocaleTimeString([],{
            hour:"numeric"
        });
    });

    const temperatures = hourly.temperature_2m.slice(0,24);

    if(temperatureChart){
        temperatureChart.destroy();
    }

    temperatureChart = new Chart(ctx,{
        type:"line",
        data:{
            labels:labels,
          datasets:[{
    label:"Temperature (°C)",
    data:temperatures,
    borderColor:"#001f54",
    backgroundColor:"rgba(0,31,84,0.45)",
    borderWidth:4,
    fill:true,
    tension:0.45,
    pointRadius:2,
    pointHoverRadius:6,
    pointBackgroundColor:"#001f54",
    pointBorderColor:"#001f54"
}]
        },
        options:{
            responsive:true,
            maintainAspectRatio:false,
            plugins:{
                legend:{
                    display:false
                }
            },
           scales:{
    x:{
        ticks:{
            color:"#ffffff"
        },
        grid:{
            color:"rgba(255,255,255,0.08)"
        }
    },
    y:{
        beginAtZero:false,
        ticks:{
            color:"#ffffff"
        },
        grid:{
            color:"rgba(255,255,255,0.08)"
        }
    }
}
        }
    });

}