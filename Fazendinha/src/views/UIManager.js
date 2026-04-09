/**
 * UIManager - Enhanced with Shop UI
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class UIManager {
    constructor(model) {
        this.model = model;
        this.coinEl = document.getElementById('coin-count');
        this.levelEl = document.getElementById('level-count');
        this.timeEl = document.getElementById('time-display');
        this.dayEl = document.getElementById('day-display');
        this.xpBarFill = document.getElementById('xp-bar-fill');
        this.xpText = document.getElementById('xp-text');
        this.inventoryEl = document.getElementById('inventory-bar');
        this.notificationsEl = document.getElementById('notifications');
        
        this.shopModal = document.getElementById('shop-modal');
        this.shopContainer = document.getElementById('shop-items-container');
        this.actionPrompt = document.getElementById('action-prompt');

        this.init();
    }

    init() {
        this.renderInventory();
        this.updateStats();

        // Subscriptions
        FAZENDINHA.events.subscribe('COINS_CHANGED', (coins) => {
            this.coinEl.textContent = coins.toFixed(0);
            this.animateStat(this.coinEl);
        });

        FAZENDINHA.events.subscribe('INVENTORY_CHANGED', () => this.renderInventory());

        FAZENDINHA.events.subscribe('XP_CHANGED', ({ xp, nextLevelXP }) => {
            const pct = Math.min((xp / nextLevelXP) * 100, 100);
            this.xpBarFill.style.width = `${pct}%`;
            this.xpText.textContent = `${xp.toFixed(0)}/${nextLevelXP}`;
        });

        FAZENDINHA.events.subscribe('LEVEL_UP', (level) => {
            this.levelEl.textContent = level;
            this.notify(`🍎 NÍVEL ${level}!`, 'success');
        });

        FAZENDINHA.events.subscribe('NEW_DAY', (day) => {
            this.dayEl.textContent = `Dia ${day}`;
        });

        FAZENDINHA.events.subscribe('SLOT_SELECTED', (index) => {
            this.refreshInventoryUI(index);
        });

        // Shop UI Handlers
        document.getElementById('shop-btn').onclick = () => this.openShop();
        document.getElementById('close-shop').onclick = () => this.closeShop();
    }

    updateTime(timeStr) {
        if (this.timeEl) this.timeEl.textContent = timeStr;
    }

    updateStats() {
        this.coinEl.textContent = this.model.data.coins.toFixed(0);
        this.levelEl.textContent = this.model.data.level;
    }

    animateStat(el) {
        el.parentElement.style.transform = 'scale(1.2)';
        setTimeout(() => el.parentElement.style.transform = 'scale(1)', 200);
    }

    renderInventory() {
        this.inventoryEl.innerHTML = '';
        this.model.data.inventory.forEach((item, index) => {
            const catalogItem = window.FAZENDINHA.PlantCatalog.find(p => p.id === item.id) || {};
            const icon = catalogItem.icon || item.icon || '🌱';

            const slot = document.createElement('div');
            slot.className = `inventory-slot ${index === this.model.data.selectedSlot ? 'active' : ''}`;
            slot.style.borderBottom = `4px solid ${item.rarity.color}`;
            slot.innerHTML = `
                <span class="slot-icon" style="color: ${item.color}">${icon}</span>
                <span class="slot-name" style="color: ${item.rarity.color}">${item.rarity.name}</span>
                <span class="slot-count">${item.count}</span>
            `;
            slot.onclick = () => this.model.selectSlot(index);
            this.inventoryEl.appendChild(slot);
        });
    }

    refreshInventoryUI(selectedIndex) {
        const slots = this.inventoryEl.querySelectorAll('.inventory-slot');
        slots.forEach((slot, i) => {
            slot.classList.toggle('active', i === selectedIndex);
        });
    }

    showActionPrompt(show) {
        this.actionPrompt.classList.toggle('hidden', !show);
    }

    openShop() {
        this.shopModal.classList.remove('hidden');
        FAZENDINHA.events.publish('SHOP_TOGGLED', true);
        this.renderShop();
    }

    closeShop() {
        this.shopModal.classList.add('hidden');
        FAZENDINHA.events.publish('SHOP_TOGGLED', false);
    }

    renderShop() {
        this.shopContainer.innerHTML = '';
        const shopItems = window.FAZENDINHA.PlantCatalog.filter(item => !item.ignoreShop);
        shopItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'shop-item';
            card.innerHTML = `
                <div class="item-rarity-tag" style="background: ${item.rarity.color}">${item.rarity.name}</div>
                <div style="font-size: 2rem; color: ${item.color}">${item.icon || '🌱'}</div>
                <h3 style="margin: 10px 0">${item.name}</h3>
                <div class="item-price">💰 ${item.price}</div>
                <button class="buy-btn" ${this.model.data.coins < item.price ? 'disabled' : ''}>Comprar</button>
            `;
            const btn = card.querySelector('.buy-btn');
            btn.onclick = () => {
                if (this.model.buyItem(item)) {
                    this.notify(`Comprou ${item.name}!`, 'success');
                    this.renderShop(); // Refresh to update buttons disabled state
                }
            };
            this.shopContainer.appendChild(card);
        });
    }

    notify(message, type = 'info') {
        const div = document.createElement('div');
        div.className = `notification ${type}`;
        div.innerHTML = message;
        this.notificationsEl.appendChild(div);
        setTimeout(() => div.classList.add('fade-out'), 2500);
        setTimeout(() => div.remove(), 3000);
    }
}

window.FAZENDINHA.UIManager = UIManager;
