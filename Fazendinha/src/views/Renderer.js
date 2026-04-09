/**
 * Renderer - Enhanced with NPC and Shop visuals
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class Renderer {
    constructor(canvas, model, grid, player, timeSystem, npc) {
        this.ctx = canvas.getContext('2d');
        this.model = model;
        this.grid = grid;
        this.player = player;
        this.timeSystem = timeSystem;
        this.npc = npc;
        this.tileSize = 64;
        
        this.scenery = this.generateScenery();
        this.animations = [];

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        FAZENDINHA.events.subscribe('PLANT_PLACED', ({x, y}) => {
            this.addAnimation(x * 64 + 32, y * 64 + 32, 'planting');
        });
    }

    resize() {
        this.ctx.canvas.width = window.innerWidth;
        this.ctx.canvas.height = window.innerHeight;
    }

    generateScenery() {
        const decor = [];
        for(let i=0; i<40; i++) {
            decor.push({
                x: Math.random() * 3000 - 1500,
                y: Math.random() * 3000 - 1500,
                type: Math.random() > 0.4 ? 'grass' : 'tree',
                size: 5 + Math.random() * 15
            });
        }
        return decor;
    }

    addAnimation(x, y, type) {
        this.animations.push({ x, y, type, start: Date.now(), duration: 500 });
    }

    render() {
        this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        
        const camX = this.ctx.canvas.width / 2 - this.player.x;
        const camY = this.ctx.canvas.height / 2 - this.player.y;
        
        this.ctx.save();
        this.ctx.translate(camX, camY);

        this.drawGround();
        this.drawFences();
        this.drawNPC();
        this.drawGrid();
        this.drawScenery();
        this.drawPlayer();
        this.drawAnimations();

        this.ctx.restore();

        this.drawDayNightOverlay();
    }

    getBiomeColors() {
        switch(this.timeSystem.currentBiome) {
            case 'spring': return { grass: '#2e7d32', tree: '#1B5E20', accent: '#81C784' };
            case 'autumn': return { grass: '#8D6E63', tree: '#E65100', accent: '#FFB74D' };
            case 'winter': return { grass: '#90A4AE', tree: '#263238', accent: '#E1F5FE' };
            default: return { grass: '#2e7d32', tree: '#1B5E20', accent: '#81C784' };
        }
    }

    drawGround() {
        const colors = this.getBiomeColors();
        this.ctx.fillStyle = colors.grass;
        this.ctx.fillRect(this.player.x - 2000, this.player.y - 2000, 4000, 4000);
    }

    drawNPC() {
        const nx = this.npc.x;
        const ny = this.npc.y;

        // Stall / Barraca
        this.ctx.fillStyle = '#795548';
        this.ctx.fillRect(nx - 60, ny - 60, 120, 40);
        this.ctx.fillStyle = '#D32F2F'; // Red awning
        this.ctx.beginPath();
        this.ctx.moveTo(nx - 70, ny - 60);
        this.ctx.lineTo(nx + 70, ny - 60);
        this.ctx.lineTo(nx + 50, ny - 90);
        this.ctx.lineTo(nx - 50, ny - 90);
        this.ctx.fill();

        // Merchant character
        this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(nx, ny + 15, 20, 10, 0, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#9C27B0'; // Purple Merchant
        this.ctx.beginPath();
        this.ctx.arc(nx, ny, 20, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Merchant Hat
        this.ctx.fillStyle = '#4A148C';
        this.ctx.fillRect(nx - 15, ny - 25, 30, 15);
        this.ctx.fillRect(nx - 25, ny - 15, 50, 5);
    }

    drawPlot(plot) {
        const x = plot.x * this.tileSize;
        const y = plot.y * this.tileSize;

        if (plot.state !== window.FAZENDINHA.PlotState.EMPTY) {
            this.ctx.fillStyle = plot.isWatered ? '#3E2723' : '#8D6E63'; // Dry dirt is light brown, watered is dark
            this.ctx.beginPath();
            this.ctx.roundRect(x + 4, y + 4, this.tileSize - 8, this.tileSize - 8, 12);
            this.ctx.fill();

            if (plot.isWatered && plot.state !== window.FAZENDINHA.PlotState.SPRINKLER) {
                this.ctx.fillStyle = 'rgba(129, 212, 250, 0.4)';
                this.ctx.beginPath();
                this.ctx.arc(x + 15, y + 15, 3, 0, Math.PI * 2);
                this.ctx.arc(x + 45, y + 40, 2, 0, Math.PI * 2);
                this.ctx.arc(x + 25, y + 50, 2.5, 0, Math.PI * 2);
                this.ctx.fill();
            }

            if (plot.state === window.FAZENDINHA.PlotState.SPRINKLER) {
                this.drawSprinkler(x, y);
            } else if (plot.state === window.FAZENDINHA.PlotState.DEAD) {
                this.drawDeadPlant(x, y);
            } else if (plot.plant) {
                this.drawPlant(x, y, plot.plant);
            }
        }
    }

    drawSprinkler(x, y) {
        const img = this.assets ? this.assets.get('regador') : null;
        if (img) {
            this.ctx.drawImage(img, x, y, this.tileSize, this.tileSize);
        } else {
            // Fallback
            const cx = x + this.tileSize / 2;
            const cy = y + this.tileSize / 2;
            this.ctx.fillStyle = '#78909C';
            this.ctx.fillRect(cx - 12, cy - 12, 24, 24);
        }
        
        // Animated water spray
        const cx = x + this.tileSize / 2;
        const cy = y + this.tileSize / 2;
        const spray = Math.abs(Math.sin(Date.now() / 200) * 15);
        this.ctx.fillStyle = `rgba(129, 212, 250, ${0.4 + (spray/30)})`;
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 15 + spray, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawDeadPlant(x, y) {
        const cx = x + this.tileSize / 2;
        const cy = y + this.tileSize / 2;
        this.ctx.strokeStyle = '#4E342E';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(cx - 10, cy + 10);
        this.ctx.lineTo(cx, cy - 5);
        this.ctx.lineTo(cx + 8, cy + 5);
        this.ctx.stroke();
    }

    drawPlant(x, y, plant) {
        const centerX = x + this.tileSize / 2;
        const centerY = y + this.tileSize / 2;
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);

        const imgName = plant.id === 'lettuce' ? 'alface' : 'plantas';
        const img = this.assets ? this.assets.get(imgName) : null;

        if (img) {
            // Standard crop fallback logic: slice horizontally assuming 4 growth stages
            const stages = 4;
            const currentStage = Math.floor(plant.progress * (stages - 0.01)); 
            let frameW = img.width / stages;
            let frameH = img.height; 

            // If it's a grid instead of a line, we assume a 2x2 grid for missing values
            let sx = currentStage * frameW;
            let sy = 0;
            // If the image is squarish, it might be 2x2
            if (img.width < img.height * 2) {
                const sCol = currentStage % 2;
                const sRow = Math.floor(currentStage / 2);
                sx = sCol * (img.width / 2);
                sy = sRow * (img.height / 2);
                frameW = img.width / 2;
                frameH = img.height / 2;
            }

            this.ctx.drawImage(img, sx, sy, frameW, frameH, -24, -24, 48, 48);
            
            if (plant.isReady && plant.rarity.multiplier > 1.5) {
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = plant.rarity.color;
                this.ctx.strokeStyle = plant.rarity.color;
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(-24, -24, 48, 48);
            }
        } else {
            // ...fallback code...
            // Fallback
            this.ctx.fillStyle = plant.color;
            this.ctx.beginPath();
            if (plant.isReady) {
                this.ctx.arc(0, -10, 15, 0, Math.PI * 2);
                this.ctx.fill();
                if (plant.rarity.multiplier > 1.5) {
                    this.ctx.shadowBlur = 15;
                    this.ctx.shadowColor = plant.rarity.color;
                    this.ctx.strokeStyle = 'white';
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();
                }
            } else {
                this.ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
        
        this.ctx.restore();
    }

    drawPlayer() {
        const px = this.player.x;
        const py = this.player.y;
        const bounce = this.player.isMoving ? Math.abs(Math.sin(Date.now() / 100) * 5) : 0;

        this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(px, py + 15, 20, 10, 0, 0, Math.PI * 2);
        this.ctx.fill();

        const img = this.assets ? this.assets.get('jogador') : null;
        if (img) {
            // Draw full asset since it is now a single image (500x500)
            this.ctx.drawImage(img, px - 96, py - 96 - bounce, 192, 192);
        } else {
            // Fallback
            this.ctx.fillStyle = '#FFD54F';
            this.ctx.beginPath();
            this.ctx.arc(px, py - bounce, 20, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillStyle = '#FBC02D';
            this.ctx.beginPath();
            this.ctx.arc(px, py - 5 - bounce, 25, Math.PI, 0); 
            this.ctx.fill();
            this.ctx.fillRect(px - 10, py - 20 - bounce, 20, 15);
        }
    }

    drawDayNightOverlay() {
        const h = this.timeSystem.timeOfDay;
        let opacity = 0;
        let color = '0, 0, 40';

        if (h < 5 || h > 20) opacity = 0.5;
        else if (h >= 5 && h < 8) opacity = 0.5 * (1 - (h - 5) / 3);
        else if (h >= 17 && h <= 20) {
             opacity = 0.4 * ((h - 17) / 3);
             color = '255, 100, 0';
        }

        if (opacity > 0) {
            this.ctx.fillStyle = `rgba(${color}, ${opacity})`;
            this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        }
    }

    drawGrid() {
        for (let y = 0; y < this.grid.length; y++) {
            for (let x = 0; x < this.grid[y].length; x++) {
                this.drawPlot(this.grid[y][x]);
            }
        }
    }

    drawAnimations() {
        const now = Date.now();
        this.animations = this.animations.filter(anim => {
            const elapsed = now - anim.start;
            const t = elapsed / anim.duration;
            if (t >= 1) return false;

            if (anim.type === 'planting') {
                this.ctx.fillStyle = `rgba(100, 70, 40, ${1 - t})`;
                for(let i=0; i<8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    const r = t * 40;
                    this.ctx.beginPath();
                    this.ctx.arc(anim.x + Math.cos(angle) * r, anim.y + Math.sin(angle) * r, 5 * (1-t), 0, Math.PI*2);
                    this.ctx.fill();
                }
            }
            return true;
        });
    }

    drawScenery() {
        const colors = this.getBiomeColors();
        this.scenery.forEach(s => {
            const isTree = s.type === 'tree';
            const img = this.assets ? this.assets.get(isTree ? 'arvore' : 'arbusto') : null;
            
            if (img) {
                const size = isTree ? 120 : s.size * 6; // slightly bigger for better visual
                this.ctx.drawImage(img, s.x - size/2, s.y - size/2, size, size);
            } else {
                // Fallback
                this.ctx.fillStyle = isTree ? colors.tree : colors.accent;
                this.ctx.beginPath();
                if (isTree) {
                    this.ctx.arc(s.x, s.y, 40, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.fillStyle = '#3E2723';
                    this.ctx.fillRect(s.x - 5, s.y + 35, 10, 15);
                } else {
                    this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        });
    }

    drawFences() {
        const farmSize = this.model.data.farmSize || 8;
        const gridWidth = farmSize * this.tileSize;
        const gridHeight = farmSize * this.tileSize;
        this.ctx.strokeStyle = '#5D4037';
        this.ctx.lineWidth = 8;
        this.ctx.strokeRect(-10, -10, gridWidth + 20, gridHeight + 20);
    }
}

window.FAZENDINHA.Renderer = Renderer;
