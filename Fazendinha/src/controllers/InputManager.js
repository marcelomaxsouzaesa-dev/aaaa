/**
 * InputManager - Keyboard and Mouse inputs
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class InputManager {
    constructor(canvas, controller) {
        this.canvas = canvas;
        this.controller = controller;
        this.keys = {};

        this.init();
    }

    init() {
        // Mouse/Touch for movement AND interaction
        this.canvas.addEventListener('mousedown', (e) => this.handleMouse(e));
        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length > 0) {
                // Prevent default to avoid double-firing mousedown on touch devices
                e.preventDefault();
                this.handleMouse({
                    clientX: e.touches[0].clientX,
                    clientY: e.touches[0].clientY
                });
            }
        }, { passive: false });
        
        // Keyboard for movement
        window.addEventListener('keydown', (e) => this.keys[e.key.toLowerCase()] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key.toLowerCase()] = false);
        window.addEventListener('blur', () => this.clearKeys()); // Prevent stuck keys on alt-tab

        FAZENDINHA.events.subscribe('SHOP_TOGGLED', () => this.clearKeys());
    }

    clearKeys() {
        this.keys = {};
    }

    handleMouse(e) {
        if (e.clientX == null || e.clientY == null) return; // Guard against events missing coordinates

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Convert screen to world coordinates
        const camX = this.canvas.width / 2 - this.controller.player.x;
        const camY = this.canvas.height / 2 - this.controller.player.y;
        
        const worldX = x - camX;
        const worldY = y - camY;

        const gridX = Math.floor(worldX / 64);
        const gridY = Math.floor(worldY / 64);

        const farmSize = this.controller.model.data.farmSize || 8;
        if (gridX >= 0 && gridX < farmSize && gridY >= 0 && gridY < farmSize) {
            // Clicked on grid -> try interaction
            this.controller.player.isClickMoving = true;
            this.controller.handlePlotClick(gridX, gridY);
        } else {
            // Clicked outside -> move there
            this.controller.player.isClickMoving = true;
            this.controller.player.moveTo(worldX, worldY);
        }
    }

    update(dt) {
        // Key-based movement (WASD / Arrows)
        let moveX = 0;
        let moveY = 0;

        if (this.keys['w'] || this.keys['arrowup']) moveY -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) moveY += 1;
        if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
        if (this.keys['d'] || this.keys['arrowright']) moveX += 1;

        if (moveX !== 0 || moveY !== 0) {
            const speed = 5;
            this.controller.player.isClickMoving = false; // Keyboard overrides click
            // Set target significantly ahead so the player has a clear direction to move
            // This prevents "jitter" where the target is too close to the current position
            this.controller.player.targetX = this.controller.player.x + moveX * 100;
            this.controller.player.targetY = this.controller.player.y + moveY * 100;
        } else if (this.controller.player.isMoving && !this.controller.player.isClickMoving) {
            // If no keys pressed, snap target to current position to stop (unless moved by click)
            // Note: need to differentiate between click-move and key-move if we want both.
            // For now, let's just make it simple.
            this.controller.player.targetX = this.controller.player.x;
            this.controller.player.targetY = this.controller.player.y;
        }
    }
}

window.FAZENDINHA.InputManager = InputManager;
