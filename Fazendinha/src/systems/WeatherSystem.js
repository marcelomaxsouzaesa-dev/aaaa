/**
 * WeatherSystem - Global Scope
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class WeatherSystem {
    constructor() {
        this.currentWeather = 'sunny';
        this.nextChange = Date.now() + 30000;
    }

    update() {
        if (Date.now() > this.nextChange) {
            this.changeWeather();
        }
    }

    changeWeather() {
        const weathers = ['sunny', 'sunny', 'rainy', 'windy'];
        this.currentWeather = weathers[Math.floor(Math.random() * weathers.length)];
        this.nextChange = Date.now() + 30000 + Math.random() * 60000;
        
        FAZENDINHA.events.publish('WEATHER_CHANGED', this.currentWeather);
    }

    getGrowthMultiplier() {
        return this.currentWeather === 'rainy' ? 2.5 : 1;
    }
}

window.FAZENDINHA.WeatherSystem = WeatherSystem;
