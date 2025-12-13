// Canvas setup
const canvas = document.getElementById('weatherCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Animation objects
let raindrops = [], clouds = [], stars = [], shootingStars = [], snowflakes = [], birds = [], lightning = 0;
let currentWeather = "clear", isNight = false;
let sun = { x: 0, y: 0, radius: 50 }, moon = { x: 0, y: 0, radius: 40 };
let cityTime = new Date();

// Initialize animations
function initWeatherAnimation(weather) {
    currentWeather = weather;
    raindrops = []; clouds = []; stars = []; shootingStars = []; snowflakes = []; birds = []; lightning = 0;

    if (["clouds", "rain", "drizzle", "thunderstorm", "clouds_night", "clear", "clear_night"].includes(weather)) {
        for (let i = 0; i < 6; i++) {
            clouds.push({
                x: Math.random() * canvas.width,
                y: Math.random() * (canvas.height / 2),
                width: 120 + Math.random() * 150,
                height: 50 + Math.random() * 50,
                speed: 0.1 + Math.random() * 0.3,
                opacity: 0.3 + Math.random() * 0.4
            });
        }
    }

    if (["rain", "drizzle", "thunderstorm"].includes(weather)) {
        for (let i = 0; i < 180; i++) {
            raindrops.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                length: 10 + Math.random() * 25,
                speed: 2 + Math.random() * 4
            });
        }
    }

    if (weather === "snow") {
        for (let i = 0; i < 150; i++) {
            snowflakes.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: 1 + Math.random() * 3,
                speed: 1 + Math.random() * 2
            });
        }
    }

    if (isNight) {
        for (let i = 0; i < 120; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * (canvas.height / 2),
                radius: Math.random() * 2
            });
        }
    }

    if (!isNight && (weather === "clear")) {
        for (let i = 0; i < 6; i++) {
            birds.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height / 2,
                speed: 1 + Math.random() * 2,
                size: 10 + Math.random() * 5,
                wave: Math.random() * 1.5
            });
        }
    }
}

// Animate loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sky gradient
    let skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (isNight) {
        skyGradient.addColorStop(0, "#000011");
        skyGradient.addColorStop(1, "#000033");
    } else if (currentWeather === "clear") {
        skyGradient.addColorStop(0, "#87CEEB");
        skyGradient.addColorStop(1, "#B0E0E6");
    } else {
        skyGradient.addColorStop(0, "#777777");
        skyGradient.addColorStop(1, "#444444");
    }
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sun / Moon
    if (!isNight && currentWeather === "clear") {
        let sunAngle = ((cityTime.getUTCHours() + cityTime.getUTCMinutes() / 60) / 24) * 2 * Math.PI - Math.PI / 2;
        sun.x = canvas.width / 2 + Math.cos(sunAngle) * canvas.width / 2;
        sun.y = canvas.height * 0.75 - Math.sin(sunAngle) * canvas.height / 1.5;
        ctx.fillStyle = "#FFD700";
        ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.radius, 0, Math.PI * 2); ctx.fill();
    } else if (isNight) {
        let moonAngle = ((cityTime.getUTCHours() + cityTime.getUTCMinutes() / 60) / 24) * 2 * Math.PI - Math.PI / 2;
        moon.x = canvas.width / 2 + Math.cos(moonAngle) * canvas.width / 2;
        moon.y = canvas.height * 0.75 - Math.sin(moonAngle) * canvas.height / 1.5;
        ctx.fillStyle = "#EEEEDD";
        ctx.beginPath(); ctx.arc(moon.x, moon.y, moon.radius, 0, Math.PI * 2); ctx.fill();
    }

    // Clouds
    clouds.forEach(c => {
        ctx.fillStyle = `rgba(200, 200, 200, ${c.opacity})`;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.width, c.height, 0, 0, Math.PI * 2);
        ctx.fill();
        c.x += c.speed; if (c.x - c.width > canvas.width) c.x = -c.width;
    });

    // Rain
    if (["rain", "drizzle", "thunderstorm"].includes(currentWeather)) {
        ctx.strokeStyle = "rgba(174,194,224,0.5)"; ctx.lineWidth = 1;
        raindrops.forEach(d => {
            ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y + d.length); ctx.stroke();
            d.y += d.speed; if (d.y > canvas.height) d.y = -d.length;
        });
    }

    // Snow
    if (currentWeather === "snow") {
        ctx.fillStyle = "white";
        snowflakes.forEach(s => {
            ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.fill();
            s.y += s.speed; if (s.y > canvas.height) s.y = -s.radius;
        });
    }

    // Stars
    if (isNight) {
        stars.forEach(s => {
            ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.fill();
        });
        if (Math.random() < 0.01 && shootingStars.length < 3) {
            shootingStars.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height / 2, length: 0, speed: 10 + Math.random() * 5 });
        }
        shootingStars.forEach((s, index) => {
            ctx.strokeStyle = "white"; ctx.beginPath();
            ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.length, s.y + s.length / 2); ctx.stroke();
            s.x += s.speed; s.y += s.speed / 2; s.length += s.speed;
            if (s.x > canvas.width || s.y > canvas.height / 2) shootingStars.splice(index, 1);
        });
    }

    // Birds
    birds.forEach(b => {
        ctx.fillStyle = "black"; ctx.beginPath();
        let waveY = b.y + Math.sin(b.x * b.wave * 0.01) * 20;
        ctx.moveTo(b.x, waveY); ctx.lineTo(b.x - b.size / 2, waveY + b.size / 2); ctx.lineTo(b.x + b.size / 2, waveY + b.size / 2); ctx.closePath(); ctx.fill();
        b.x += b.speed; if (b.x > canvas.width + 50) b.x = -50;
    });

    // Lightning
    if (currentWeather === "thunderstorm") {
        if (Math.random() < 0.002) lightning = 1;
        if (lightning > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${lightning})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height); lightning -= 0.05;
        }
    }

    requestAnimationFrame(animate);
}
animate();

// Weather button click
document.getElementById('btn').addEventListener('click', async () => {
    const city = document.getElementById('city').value.trim();
    if (!city) return alert("Please enter a city name.");

    const apiKey = "5f393d10422ccb44ddc3fa7400d8ada4"; // replace with your key
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.cod !== 200) throw new Error(data.message);

        // ---- TIME FIX START ----

        if (window._cityTimeIntervalId) {
            clearInterval(window._cityTimeIntervalId);
            window._cityTimeIntervalId = null;
        }

        const cityOffsetMs = data.timezone * 1000;
        const sunriseMs = (data.sys.sunrise + data.timezone) * 1000;
        const sunsetMs = (data.sys.sunset + data.timezone) * 1000;
        let cityTimeMs = Date.now() + cityOffsetMs;

        // Determine day/night
        isNight = cityTimeMs < sunriseMs || cityTimeMs >= sunsetMs;

        // Weather type for night
        let weather = data.weather[0].main.toLowerCase();
        if (isNight && weather === "clear") weather = "clear_night";
        if (isNight && weather === "clouds") weather = "clouds_night";

        initWeatherAnimation(weather);

        // ⭐ Fog display
        if (weather.includes("fog") || weather.includes("mist") || weather.includes("haze")) {
            document.getElementById("fog").style.display = "block";
        } else {
            document.getElementById("fog").style.display = "none";
        }

        // ⭐ Birds display (morning 6–9 AM)
        const hour = new Date(cityTimeMs).getHours();
        if (hour >= 6 && hour <= 9 && !isNight) {
            document.getElementById("birds").style.display = "block";
        } else {
            document.getElementById("birds").style.display = "none";
        }

        // ⭐ Sunrise background
        if (hour >= 5 && hour <= 7 && !isNight) {
            document.body.classList.add("sunrise");
        } else {
            document.body.classList.remove("sunrise");
        }

        // Function to display time & weather
        function updateDisplay(ms) {
            const t = new Date(ms);
            const hh = t.getUTCHours().toString().padStart(2, "0");
            const mm = t.getUTCMinutes().toString().padStart(2, "0");
            const ss = t.getUTCSeconds().toString().padStart(2, "0");

            document.getElementById("result").innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>Temperature: ${data.main.temp} °C</p>
    <p>Weather: ${data.weather[0].description}</p>
    <p>Local time: ${hh}:${mm}:${ss}</p>
    <p>Sunrise: ${new Date(sunriseMs).toUTCString().slice(-12, -4)}
       | Sunset: ${new Date(sunsetMs).toUTCString().slice(-12, -4)}
    </p>
  `;
        }

        updateDisplay(cityTimeMs);

        window._cityTimeIntervalId = setInterval(() => {
            cityTimeMs += 1000;
            cityTime = new Date(cityTimeMs);
            isNight = cityTimeMs < sunriseMs || cityTimeMs >= sunsetMs;

            // Update birds display
            const h = cityTime.getHours();
            if (h >= 6 && h <= 9 && !isNight) {
                document.getElementById("birds").style.display = "block";
            } else {
                document.getElementById("birds").style.display = "none";
            }

            // Sunrise background
            if (h >= 5 && h <= 7 && !isNight) {
                document.body.classList.add("sunrise");
            } else {
                document.body.classList.remove("sunrise");
            }

            updateDisplay(cityTimeMs);
        }, 1000);

        // ---- TIME FIX END ----

    } catch (err) {
        document.getElementById('result').innerHTML = `<p style="color:red;">${err.message}</p>`;
    }
});