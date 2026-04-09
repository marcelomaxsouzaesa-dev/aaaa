/**
 * Main Controller - Fazendinha (Updated with Merchant & Rarities)
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class GameController {
    constructor() {
        // Models & Systems
        this.model = new FAZENDINHA.GameModel();
        this.grid = this.initGrid();
        const middlePixel = (this.model.data.farmSize * 64) / 2;
        this.player = new FAZENDINHA.Player(middlePixel, middlePixel);
        this.timeSystem = new FAZENDINHA.TimeSystem();
        
        // NPC - The Merchant
        this.merchant = new FAZENDINHA.NPC(600, 100, 'Mercador Errante');

        // Views
        this.canvas = document.getElementById('game-canvas');
        this.renderer = new FAZENDINHA.Renderer(this.canvas, this.model, this.grid, this.player, this.timeSystem, this.merchant);
        this.ui = new FAZENDINHA.UIManager(this.model);
        
        // Controllers
        this.input = new FAZENDINHA.InputManager(this.canvas, this);
        this.weather = new FAZENDINHA.WeatherSystem();
        this.saver = new FAZENDINHA.SaveSystem(this.model, this.grid);
        this.assets = new FAZENDINHA.AssetManager();

        this.lastTime = performance.now();
        this.saveTimer = 0;

        this.assets.loadAll(() => {
            this.renderer.assets = this.assets; // Link assets to renderer
            this.init();
            this.loop();
        });
    }

    init() {
        if (this.saver.load()) {
            this.ui.notify('Progresso recuperado!', 'info');
        } else {
            this.ui.notify('Bem-vindo à Fazendinha!', 'success');
        }
        
        // Give 15 coins to the player (fulfilling request: 'me de 15 moedas ao atualizar o jogo')
        if (!localStorage.getItem('update_gift_v2')) {
            this.model.addCoins(15);
            this.ui.notify('🎁 +15 moedas de Atualização!', 'success');
            localStorage.setItem('update_gift_v2', 'true');
        }

        this.ui.updateStats();
        
        FAZENDINHA.events.subscribe('FARM_EXPANDED', (newSize) => {
            this.expandGridTo(newSize);
            this.ui.notify(`Fazenda expandida para ${newSize}x${newSize}!`, 'success');
        });

        FAZENDINHA.events.subscribe('NEW_DAY', (day) => {
            // End of day logic for crops
            for (let y = 0; y < this.grid.length; y++) {
                for (let x = 0; x < this.grid[y].length; x++) {
                    const plot = this.grid[y][x];
                    
                    if (plot.state === FAZENDINHA.PlotState.PLANTED) {
                        if (!plot.isWatered && Math.random() < 0.20) {
                            plot.state = FAZENDINHA.PlotState.DEAD;
                        }
                    }
                    
                    if (plot.state !== FAZENDINHA.PlotState.SPRINKLER) {
                        plot.isWatered = false; // Plants dry out every morning
                    }
                }
            }
        });
    }

    expandGridTo(newSize) {
        for (let y = 0; y < newSize; y++) {
            if (!this.grid[y]) this.grid[y] = [];
            for (let x = 0; x < newSize; x++) {
                if (!this.grid[y][x]) {
                    this.grid[y][x] = new FAZENDINHA.Plot(x, y);
                }
            }
        }
    }

    initGrid() {
        const grid = [];
        for (let y = 0; y < this.model.data.farmSize; y++) {
            grid[y] = [];
            for (let x = 0; x < this.model.data.farmSize; x++) {
                grid[y][x] = new FAZENDINHA.Plot(x, y);
            }
        }
        return grid;
    }


    handlePlotClick(x, y) {
        if (!this.grid[y] || !this.grid[y][x]) return;
        
        const plot = this.grid[y][x];
        const selectedItem = this.model.selectedItem;

        if (!this.player.canInteractWith(x, y, 64)) {
            this.ui.notify('Muito longe!', 'warning');
            this.player.moveTo(x * 64 + 32, y * 64 + 32);
            return;
        }

        if (selectedItem && selectedItem.id === 'watering_can') {
            if (plot.water()) {
                this.ui.notify('Regado!', 'info');
            }
            return;
        }
        
        if (selectedItem && selectedItem.id === 'sprinkler' && selectedItem.count > 0) {
            if (plot.state === FAZENDINHA.PlotState.EMPTY || plot.state === FAZENDINHA.PlotState.TILLED) {
                plot.state = FAZENDINHA.PlotState.SPRINKLER;
                plot.isWatered = true;
                selectedItem.count--;
                this.ui.renderInventory();
                this.ui.notify('Regador Automático instalado!', 'success');
            }
            return;
        }

        switch (plot.state) {
            case FAZENDINHA.PlotState.EMPTY:
                if (plot.till()) this.ui.notify('Terra arada!', 'info');
                break;
            case FAZENDINHA.PlotState.TILLED:
                if (selectedItem && selectedItem.count > 0) {
                    if (plot.plantSeed(selectedItem)) {
                        selectedItem.count--;
                        if (selectedItem.count <= 0) {
                            this.model.removeFromInventory(selectedItem.id);
                            this.model.selectSlot(0); // Default to first slot to prevent selection errors
                        }
                        this.ui.renderInventory();
                        FAZENDINHA.events.publish('PLANT_PLACED', {x, y});
                    }
                }
                break;
            case FAZENDINHA.PlotState.READY:
                const harvest = plot.harvest();
                if (harvest) {
                    // Benefit from Rarity Multiplier
                    const profit = harvest.value * harvest.rarity.multiplier;
                    this.model.addCoins(profit);
                    this.model.addXP(harvest.xp);
                    this.ui.notify(`+${profit.toFixed(0)} moedas (${harvest.rarity.name})`, 'success');
                }
                break;
        }
    }

    update(dt) {
        this.timeSystem.update(dt);
        this.weather.update();
        
        let multiplier = this.weather.getGrowthMultiplier();
        if (this.timeSystem.isNight()) multiplier *= 0.5;

        this.player.update(dt);
        this.input.update(dt);

        for (let y = 0; y < this.grid.length; y++) {
            for (let x = 0; x < this.grid[y].length; x++) {
                const plot = this.grid[y][x];
                
                // Sprinkler aura
                if (plot.state === FAZENDINHA.PlotState.SPRINKLER) {
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const ny = y + dy;
                            const nx = x + dx;
                            if (this.grid[ny] && this.grid[ny][nx]) {
                                this.grid[ny][nx].isWatered = true;
                            }
                        }
                    }
                }
                
                plot.update(multiplier);
            }
        }

        this.ui.updateTime(this.timeSystem.getTimeFormatted());
        
        // NPC Proximity Check
        this.ui.showActionPrompt(this.merchant.isNear(this.player));

        this.saveTimer += dt;
        if (this.saveTimer > 15000) {
            this.saver.save();
            this.saveTimer = 0;
        }
    }

    loop() {
        const now = performance.now();
        let dt = now - this.lastTime;
        if (dt > 100) dt = 100; // Cap max delta time to prevent physics glitches
        this.lastTime = now;

        this.update(dt);
        this.renderer.render();

        requestAnimationFrame(() => this.loop());
    }
}

window.onload = () => {
    window.instance = new GameController();
};
