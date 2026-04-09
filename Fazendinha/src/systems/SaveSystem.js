/**
 * SaveSystem - Global Scope
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class SaveSystem {
    constructor(model, grid) {
        this.model = model;
        this.grid = grid;
        this.STORAGE_KEY = 'fazendinha_save_data_v2';
    }

    save() {
        const saveData = {
            model: this.model.data,
            time: {
                dayCount: window.instance.timeSystem.dayCount,
                timeOfDay: window.instance.timeSystem.timeOfDay,
                biome: window.instance.timeSystem.currentBiome
            },
            grid: this.grid.map(row => row.map(plot => ({
                state: plot.state,
                isWatered: plot.isWatered,
                plant: plot.plant ? {
                    id: plot.plant.id,
                    progress: plot.plant.progress,
                    startTime: plot.plant.startTime
                } : null
            })))
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(saveData));
    }

    load() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (!data) return false;

        try {
            const saveData = JSON.parse(data);
            Object.assign(this.model.data, saveData.model);
            
            // CRITICAL FIX: Self-heal old saves by removing any seed that has count <= 0
            this.model.data.inventory = this.model.data.inventory.filter(item => 
                item.count === '∞' || item.count > 0
            );

            // Reconstruct the Grid
            if (saveData.grid) {
                // Ensure grid structure is sized correctly before applying saved plots
                for (let y = 0; y < saveData.grid.length; y++) {
                    if (!this.grid[y]) this.grid[y] = [];
                    for (let x = 0; x < saveData.grid[y].length; x++) {
                        const savedPlot = saveData.grid[y][x];
                        const plot = new FAZENDINHA.Plot(x, y);
                        plot.state = savedPlot.state;
                        plot.isWatered = savedPlot.isWatered || false;
                        
                        if (savedPlot.plant) {
                            plot.plant = new FAZENDINHA.Plant({ id: savedPlot.plant.id });
                            plot.plant.progress = savedPlot.plant.progress;
                            plot.plant.startTime = savedPlot.plant.startTime;
                            
                            // Essential Catalog linkage for restored plants
                            const template = window.FAZENDINHA.PlantCatalog.find(p => p.id === savedPlot.plant.id);
                            if (template) {
                                plot.plant.name = template.name;
                                plot.plant.growTime = template.growTime;
                                plot.plant.value = template.price * 2.5;
                                plot.plant.xp = template.xp;
                                plot.plant.color = template.color;
                                plot.plant.rarity = template.rarity;
                                if (plot.plant.progress >= 1) plot.plant.isReady = true;
                            }
                        }
                        this.grid[y][x] = plot;
                    }
                }
            }

            return true;
        } catch (e) {
            console.error('Failed to load save', e);
            return false;
        }
    }
}

window.FAZENDINHA.SaveSystem = SaveSystem;
