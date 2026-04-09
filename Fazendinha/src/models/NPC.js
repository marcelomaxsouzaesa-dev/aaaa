/**
 * NPC - Merchant Character
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class NPC {
    constructor(x, y, name, type = 'merchant') {
        this.x = x;
        this.y = y;
        this.name = name;
        this.type = type;
        this.width = 50;
        this.height = 50;
        this.interactRange = 120;
    }

    isNear(player) {
        const dx = this.x - player.x;
        const dy = this.y - player.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.interactRange;
    }
}

window.FAZENDINHA.NPC = NPC;
