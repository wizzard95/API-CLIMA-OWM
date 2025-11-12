// Configuración de la API
const API_KEY = "124b92a8dd9ec01ffb0dbf64bc44af3c";
const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

// Elementos del DOM
const inputCiudad = document.querySelector("#obtener-ciudad");
const btnGeolocalizacion = document.querySelector("#btn-geolocalizacion");
const loadingOverlay = document.querySelector("#loading-overlay");
const errorMessage = document.querySelector("#error-message");
const errorText = document.querySelector("#error-text");

// Funciones de utilidad
function kelvinToCelsius(kelvin) {
    return Math.round(kelvin - 273.15);
}

function mpsToKmh(mps) {
    return Math.round(mps * 3.6);
}

function timestampToTime(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function timestampToDate(timestamp) {
    const date = new Date(timestamp * 1000);
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    return date.toLocaleDateString('es-ES', options);
}

function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': '☀️', '01n': '🌙',
        '02d': '⛅', '02n': '☁️',
        '03d': '☁️', '03n': '☁️',
        '04d': '☁️', '04n': '☁️',
        '09d': '🌧️', '09n': '🌧️',
        '10d': '🌦️', '10n': '🌧️',
        '11d': '⛈️', '11n': '⛈️',
        '13d': '❄️', '13n': '❄️',
        '50d': '🌫️', '50n': '🌫️'
    };
    return iconMap[iconCode] || '☀️';
}

function getUVRisk(uvIndex) {
    // Simulado basado en hora del día y ubicación aproximada
    const hour = new Date().getHours();
    if (hour >= 6 && hour <= 18) {
        if (uvIndex <= 2) return 'Bajo';
        if (uvIndex <= 5) return 'Moderado';
        if (uvIndex <= 7) return 'Alto';
        if (uvIndex <= 10) return 'Muy alto';
        return 'Extremo';
    }
    return 'Noche';
}

function getMoonPhase() {
    // Simulación simple de fase lunar
    const date = new Date();
    const day = date.getDate();
    const phase = (day % 30) / 30;
    if (phase < 0.125) return 'Luna Nueva';
    if (phase < 0.375) return 'Luna Creciente';
    if (phase < 0.625) return 'Luna Llena';
    if (phase < 0.875) return 'Luna Menguante';
    return 'Luna Nueva';
}

// Función para obtener datos del clima actual
async function getCurrentWeather(cityName) {
    try {
        const response = await fetch(`${WEATHER_URL}?q=${encodeURIComponent(cityName)}&units=metric&lang=es&appid=${API_KEY}`);
        if (!response.ok) throw new Error('Error en la API del clima');
        return await response.json();
    } catch (error) {
        throw new Error('Error al obtener datos del clima: ' + error.message);
    }
}

// Función para obtener pronóstico
async function getForecast(cityName) {
    try {
        const response = await fetch(`${FORECAST_URL}?q=${encodeURIComponent(cityName)}&units=metric&lang=es&appid=${API_KEY}`);
        if (!response.ok) throw new Error('Error en la API del pronóstico');
        return await response.json();
    } catch (error) {
        throw new Error('Error al obtener pronóstico: ' + error.message);
    }
}

// Función para mostrar/ocultar loading
function showLoading(show = true) {
    loadingOverlay.classList.toggle('hidden', !show);
}

// Función para mostrar error
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => errorMessage.classList.add('hidden'), 5000);
}

// Función para actualizar la UI con datos del clima
function updateWeatherUI(currentData, forecastData) {
    // Clima actual
    document.querySelector("#nombre-ciudad").textContent = `${currentData.name}, ${currentData.sys.country}`;
    document.querySelector("#fecha-actual").textContent = timestampToDate(Date.now() / 1000);
    document.querySelector("#icono-clima").textContent = getWeatherIcon(currentData.weather[0].icon);
    document.querySelector("#temperatura").textContent = `${Math.round(currentData.main.temp)}°C`;
    document.querySelector("#sensacion-termica").textContent = `Sensación térmica: ${Math.round(currentData.main.feels_like)}°C`;
    document.querySelector("#condiciones").textContent = currentData.weather[0].description;

    // Calcular temp max/min del día actual desde pronóstico
    const today = new Date().toDateString();
    let tempMax = currentData.main.temp_max || currentData.main.temp;
    let tempMin = currentData.main.temp_min || currentData.main.temp;

    if (forecastData && forecastData.list) {
        forecastData.list.slice(0, 8).forEach(item => {
            const itemDate = new Date(item.dt * 1000).toDateString();
            if (itemDate === today) {
                tempMax = Math.max(tempMax, item.main.temp_max);
                tempMin = Math.min(tempMin, item.main.temp_min);
            }
        });
    }

    document.querySelector("#temp-max").textContent = `Máx: ${Math.round(tempMax)}°C`;
    document.querySelector("#temp-min").textContent = `Mín: ${Math.round(tempMin)}°C`;

    // Métricas principales
    document.querySelector("#humedad").textContent = `${currentData.main.humidity}%`;
    document.querySelector("#viento").textContent = `${mpsToKmh(currentData.wind.speed)} km/h`;
    document.querySelector("#presion").textContent = `${currentData.main.pressure} hPa`;
    document.querySelector("#visibilidad").textContent = `${((currentData.visibility || 10000) / 1000).toFixed(1)} km`;

    // Información adicional (aproximada)
    const sunrise = currentData.sys.sunrise || (Date.now() / 1000 - 21600); // 6 horas atrás por defecto
    const sunset = currentData.sys.sunset || (Date.now() / 1000 + 43200); // 12 horas adelante por defecto
    document.querySelector("#amanecer").textContent = `Amanecer: ${timestampToTime(sunrise)}`;
    document.querySelector("#anochecer").textContent = `Anochecer: ${timestampToTime(sunset)}`;

    // Pronóstico por horas
    const hourlyContainer = document.querySelector("#pronostico-horas");
    hourlyContainer.innerHTML = '';
    if (forecastData && forecastData.list) {
        forecastData.list.slice(0, 24).forEach((hour, index) => {
            const hourDiv = document.createElement('div');
            hourDiv.className = 'bg-white/10 rounded-lg p-3 text-center min-w-[80px] hover:bg-white/20 transition-colors';
            const hourTime = new Date(hour.dt * 1000);
            hourDiv.innerHTML = `
                <p class="text-sm text-white/70">${index === 0 ? 'Ahora' : hourTime.getHours() + ':00'}</p>
                <div class="text-2xl my-2">${getWeatherIcon(hour.weather[0].icon)}</div>
                <p class="font-semibold">${Math.round(hour.main.temp)}°</p>
                <p class="text-xs text-white/70">${Math.round((hour.pop || 0) * 100)}%</p>
            `;
            hourlyContainer.appendChild(hourDiv);
        });
    }

    // Pronóstico diario
    const dailyContainer = document.querySelector("#pronostico-diario");
    dailyContainer.innerHTML = '';
    if (forecastData && forecastData.list) {
        const dailyData = {};
        forecastData.list.forEach(item => {
            const date = new Date(item.dt * 1000).toDateString();
            if (!dailyData[date]) {
                dailyData[date] = {
                    temps: [item.main.temp],
                    weather: item.weather[0],
                    pop: item.pop || 0,
                    date: item.dt
                };
            } else {
                dailyData[date].temps.push(item.main.temp);
                if (item.pop > dailyData[date].pop) dailyData[date].pop = item.pop;
            }
        });

        Object.values(dailyData).slice(0, 7).forEach(day => {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'bg-white/10 rounded-lg p-4 text-center hover:bg-white/20 transition-colors';
            const maxTemp = Math.max(...day.temps);
            const minTemp = Math.min(...day.temps);
            dayDiv.innerHTML = `
                <p class="font-semibold mb-2">${timestampToDate(day.date).split(',')[0]}</p>
                <div class="text-3xl mb-2">${getWeatherIcon(day.weather.icon)}</div>
                <p class="text-sm text-white/70 mb-1">${day.weather.description}</p>
                <p class="font-bold">${Math.round(maxTemp)}°</p>
                <p class="text-sm text-white/70">${Math.round(minTemp)}°</p>
            `;
            dailyContainer.appendChild(dayDiv);
        });
    }

    // Información detallada
    document.querySelector("#precipitacion").textContent = `${(currentData.rain?.['1h'] || 0).toFixed(1)} mm`;
    document.querySelector("#prob-lluvia").textContent = `Probabilidad: ${Math.round((forecastData?.list?.[0]?.pop || 0) * 100)}%`;

    document.querySelector("#velocidad-viento").textContent = `${mpsToKmh(currentData.wind.speed)} km/h`;
    document.querySelector("#direccion-viento").textContent = `Dirección: ${currentData.wind.deg || 0}°`;

    document.querySelector("#presion-atm").textContent = `${currentData.main.pressure} hPa`;
    document.querySelector("#nivel-mar").textContent = `Nivel del mar: ${currentData.main.pressure} hPa`; // Aproximado

    // UV simulado
    const uvIndex = Math.floor(Math.random() * 11) + 1; // Simulación
    document.querySelector("#uv-index").textContent = `UV: ${uvIndex}`;
    document.querySelector("#indice-uv").textContent = uvIndex;
    document.querySelector("#riesgo-uv").textContent = `Riesgo: ${getUVRisk(uvIndex)}`;

    document.querySelector("#visibilidad-det").textContent = `${((currentData.visibility || 10000) / 1000).toFixed(1)} km`;
    document.querySelector("#estado-vis").textContent = (currentData.visibility || 10000) > 10000 ? 'Excelente' : (currentData.visibility || 10000) > 5000 ? 'Buena' : 'Regular';

    document.querySelector("#fase-luna").textContent = getMoonPhase();
    document.querySelector("#iluminacion-luna").textContent = `Iluminación: ${Math.round((new Date().getDate() % 30) / 30 * 100)}%`;
}

// Función principal para obtener y mostrar el clima
async function fetchWeather(cityName = null) {
    try {
        showLoading(true);
        errorMessage.classList.add('hidden');

        let cityToFetch = cityName;
        if (!cityName) {
            // Usar geolocalización
            if (navigator.geolocation) {
                try {
                    const position = await new Promise((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
                    });
                    // Para geolocalización, usamos una ciudad cercana como aproximación
                    cityToFetch = 'Los Ángeles, cl'; // Fallback por simplicidad
                } catch (geoError) {
                    console.warn('Geolocalización falló, usando Los Ángeles:', geoError);
                    cityToFetch = 'Los Ángeles, cl';
                }
            } else {
                cityToFetch = 'Los Ángeles, cl';
            }
        }

        // Obtener datos actuales y pronóstico
        const [currentData, forecastData] = await Promise.all([
            getCurrentWeather(cityToFetch),
            getForecast(cityToFetch)
        ]);

        updateWeatherUI(currentData, forecastData);

        // Actualizar input si se usó geolocalización
        if (!cityName && inputCiudad.value === '') {
            inputCiudad.placeholder = 'Buscar ciudad...';
        }

    } catch (error) {
        console.error('Error:', error);
        showError(error.message);
        // Fallback a Madrid si falla
        if (!cityName) {
            try {
                const [currentData, forecastData] = await Promise.all([
                    getCurrentWeather('Madrid'),
                    getForecast('Madrid')
                ]);
                updateWeatherUI(currentData, forecastData);
                inputCiudad.value = 'Madrid';
            } catch (fallbackError) {
                showError('No se pudo cargar el clima de Madrid como alternativa');
            }
        }
    } finally {
        showLoading(false);
    }
}

// Event listeners
inputCiudad.addEventListener("keypress", (event) => {
    if (event.key === "Enter" && inputCiudad.value.trim()) {
        fetchWeather(inputCiudad.value.trim());
    }
});

btnGeolocalizacion.addEventListener("click", () => {
    inputCiudad.value = '';
    fetchWeather();
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    fetchWeather(); // Intentar geolocalización al cargar
});
