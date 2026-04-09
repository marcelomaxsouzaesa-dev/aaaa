/**
 * Player - Top-down character logic
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
        this.speed = 0.2;
        this.width = 40;
        this.height = 40;
        this.isMoving = false;
        this.isClickMoving = false;
        
        // Interaction range
        this.interactRange = 100;
    }

    update(dt) {
        // Self-healing guard: if coordinates ever become corrupted (e.g. invalid touch events), recover.
        if (Number.isNaN(this.x) || Number.isNaN(this.y)) {
            this.x = 400; this.y = 300; 
            this.targetX = 400; this.targetY = 300;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 1) {
            const step = Math.min(dist, this.speed * dt);
            this.x += (dx / dist) * step;
            this.y += (dy / dist) * step;
            this.isMoving = true;

            // Track facing direction
            if (Math.abs(dx) > Math.abs(dy)) {
                this.direction = dx > 0 ? 'right' : 'left';
            } else {
                this.direction = dy > 0 ? 'down' : 'up';
            }
        } else {
            this.x = this.targetX;
            this.y = this.targetY;
            this.isMoving = false;
            this.isClickMoving = false;
        }
    }

    moveTo(x, y) {
        this.targetX = x;
        this.targetY = y;
    }

    canInteractWith(gridX, gridY, tileSize) {
        const worldX = gridX * tileSize + tileSize / 2;
        const worldY = gridY * tileSize + tileSize / 2;
        const dx = worldX - this.x;
        const dy = worldY - this.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.interactRange;
    }
}

window.FAZENDINHA.Player = Player;
