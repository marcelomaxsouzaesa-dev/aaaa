/**
 * GameModel - Updated with Buying and Stackable Inventory
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class GameModel {
    constructor() {
        this.data = {
            coins: 15,
            xp: 0,
            level: 1,
            farmSize: 8,
            inventory: [
                { ...this.getTemplateById('watering_can'), count: '∞' }
            ],
            selectedSlot: 0
        };
    }

    getTemplateById(id) {
        return window.FAZENDINHA.PlantCatalog.find(p => p.id === id);
    }

    addCoins(amount) {
        this.data.coins += amount;
        FAZENDINHA.events.publish('COINS_CHANGED', this.data.coins);
    }

    removeCoins(amount) {
        if (this.data.coins >= amount) {
            this.data.coins -= amount;
            FAZENDINHA.events.publish('COINS_CHANGED', this.data.coins);
            return true;
        }
        return false;
    }

    buyItem(itemConfig) {
        if (this.removeCoins(itemConfig.price)) {
            if (itemConfig.id === 'farm_expansion') {
                this.expandFarm();
                return true;
            }

            const existing = this.data.inventory.find(i => i.id === itemConfig.id);
            if (existing && existing.count !== '∞') {
                existing.count++;
            } else if (!existing) {
                this.data.inventory.push({ ...itemConfig, count: 1 });
            }
            FAZENDINHA.events.publish('INVENTORY_CHANGED', this.data.inventory);
            return true;
        }
        return false;
    }

    removeFromInventory(itemId) {
        this.data.inventory = this.data.inventory.filter(i => i.id !== itemId);
        if (this.data.selectedSlot >= this.data.inventory.length) {
            this.data.selectedSlot = Math.max(0, this.data.inventory.length - 1);
        }
        FAZENDINHA.events.publish('INVENTORY_CHANGED', this.data.inventory);
    }

    expandFarm() {
        this.data.farmSize += 2;
        FAZENDINHA.events.publish('FARM_EXPANDED', this.data.farmSize);
    }

    addXP(amount) {
        this.data.xp += amount;
        const nextLevelXP = this.data.level * 100;
        if (this.data.xp >= nextLevelXP) {
            this.levelUp();
        }
        FAZENDINHA.events.publish('XP_CHANGED', { xp: this.data.xp, nextLevelXP });
    }

    levelUp() {
        this.data.level++;
        this.data.xp = 0;
        FAZENDINHA.events.publish('LEVEL_UP', this.data.level);
    }

    selectSlot(index) {
        this.data.selectedSlot = index;
        FAZENDINHA.events.publish('SLOT_SELECTED', index);
    }

    get selectedItem() {
        return this.data.inventory[this.data.selectedSlot];
    }
}

window.FAZENDINHA.GameModel = GameModel;
