/**
 * TimeSystem - Handles Day/Night cycles and Biomes
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class TimeSystem {
    constructor() {
        this.totalSeconds = 0; // Game time in seconds
        this.dayCount = 1;
        this.timeOfDay = 8; // Start at 8 AM
        
        this.dayDuration = 120000; // 2 minutes in real ms
        this.biomeInterval = 30; // 30 days per biome
        
        this.currentBiome = 'spring';
        this.biomes = ['spring', 'autumn', 'winter'];
    }

    update(dt) {
        // 2 minutes (120000ms) = 24 hours (1440 minutes)
        // Ratio: 12ms real = 8.64 game seconds
        const gameMinutesPerRealMs = 1440 / this.dayDuration;
        
        const prevTime = this.timeOfDay;
        this.timeOfDay += dt * gameMinutesPerRealMs / 60; // in hours

        if (this.timeOfDay >= 24) {
            this.timeOfDay = 0;
            this.dayCount++;
            FAZENDINHA.events.publish('NEW_DAY', this.dayCount);
            
            if (this.dayCount % this.biomeInterval === 0) {
                this.nextBiome();
            }
        }
    }

    nextBiome() {
        const idx = (this.biomes.indexOf(this.currentBiome) + 1) % this.biomes.length;
        this.currentBiome = this.biomes[idx];
        FAZENDINHA.events.publish('BIOME_CHANGED', this.currentBiome);
    }

    getTimeFormatted() {
        const h = Math.floor(this.timeOfDay);
        const m = Math.floor((this.timeOfDay % 1) * 60);
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    }

    isNight() {
        return this.timeOfDay < 6 || this.timeOfDay > 19;
    }
}

window.FAZENDINHA.TimeSystem = TimeSystem;
