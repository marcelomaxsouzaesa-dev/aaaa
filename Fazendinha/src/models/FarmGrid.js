/**
 * FarmGrid - Grid and Plot logic
 */
window.FAZENDINHA = window.FAZENDINHA || {};

const PlotState = {
    EMPTY: 'empty',
    TILLED: 'tilled',
    PLANTED: 'planted',
    READY: 'ready',
    DEAD: 'dead',
    SPRINKLER: 'sprinkler'
};

class Plant {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.growTime = config.growTime;
        this.value = config.price * 2.5; 
        this.xp = config.xp;
        this.color = config.color;
        this.rarity = config.rarity; // CRITICAL FIX: Ensure rarity is copied for drawPlant checks
        this.startTime = Date.now();
        this.progress = 0;
        this.isReady = false;
    }

    update(multiplier = 1) {
        if (this.isReady) return;

        const delta = 16.67 * multiplier;
        if (multiplier > 1) {
             this.startTime -= (delta * (multiplier - 1));
        }

        this.progress = Math.min((Date.now() - this.startTime) / this.growTime, 1);

        if (this.progress >= 1) {
            this.isReady = true;
        }
    }
}

class Plot {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.state = PlotState.EMPTY;
        this.plant = null;
        this.isWatered = false;
    }

    till() {
        if (this.state === PlotState.EMPTY) {
            this.state = PlotState.TILLED;
            return true;
        }
        return false;
    }

    plantSeed(seedConfig) {
        if (this.state === PlotState.TILLED) {
            this.state = PlotState.PLANTED;
            this.plant = new Plant(seedConfig);
            return true;
        }
        return false;
    }

    harvest() {
        if ((this.state === PlotState.PLANTED || this.state === PlotState.READY) && this.plant?.isReady) {
            const harvestedPlant = this.plant;
            this.state = PlotState.EMPTY;
            this.plant = null;
            this.isWatered = false;
            return harvestedPlant;
        } else if (this.state === PlotState.DEAD) {
            this.state = PlotState.EMPTY; // Clean up dead plant
            this.plant = null;
            return null;
        }
        return null;
    }

    water() {
        if (this.state === PlotState.TILLED || this.state === PlotState.PLANTED || this.state === PlotState.READY || this.state === PlotState.EMPTY) {
            this.isWatered = true;
            return true;
        }
        return false;
    }

    update(multiplier = 1) {
        if (this.state === PlotState.SPRINKLER) {
            this.isWatered = true;
            // The surrounding plots will be handled by the main.js loop to avoid Plot needing grid access
        } else if (this.state === PlotState.PLANTED && this.plant) {
            // Apply unwatered penalty (e.g. 20% speed)
            const effectiveMultiplier = this.isWatered ? multiplier : multiplier * 0.2;
            
            this.plant.update(effectiveMultiplier);
            if (this.plant.isReady) {
                this.state = PlotState.READY;
            }
        }
    }
}

window.FAZENDINHA.PlotState = PlotState;
window.FAZENDINHA.Plot = Plot;
