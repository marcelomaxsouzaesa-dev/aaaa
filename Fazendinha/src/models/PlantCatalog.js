/**
 * PlantCatalog - Definition of all plants and rarities
 */
window.FAZENDINHA = window.FAZENDINHA || {};

const Rarity = {
    COMMON: { name: 'Comum', color: '#BDBDBD', multiplier: 1 },
    RARE: { name: 'Raro', color: '#2196F3', multiplier: 1.5 },
    EPIC: { name: 'Épico', color: '#9C27B0', multiplier: 2.5 },
    LEGENDARY: { name: 'Lendário', color: '#FFD700', multiplier: 5 },
    MYTHIC: { name: 'Mítico', color: '#E91E63', multiplier: 10 },
    SECRET: { name: 'Secreto', color: '#000000', multiplier: 25 }
};

const PlantCatalog = [
    // --- Comuns ---
    { id: 'carrot', name: 'Cenoura', rarity: Rarity.COMMON, price: 5, xp: 10, growTime: 5000, color: '#FF9800' },
    { id: 'lettuce', name: 'Alface', rarity: Rarity.COMMON, price: 8, xp: 15, growTime: 7000, color: '#8BC34A' },
    
    // --- Raras ---
    { id: 'tomato', name: 'Tomate', rarity: Rarity.RARE, price: 20, xp: 40, growTime: 12000, color: '#F44336' },
    { id: 'solaris', name: 'Flor Solaris', rarity: Rarity.RARE, price: 35, xp: 60, growTime: 15000, color: '#FFF176' },

    // --- Épicas ---
    { id: 'crystal_flower', name: 'Flor de Cristal', rarity: Rarity.EPIC, price: 100, xp: 200, growTime: 25000, color: '#4FC3F7' },
    { id: 'shadow_berry', name: 'Amora Sombria', rarity: Rarity.EPIC, price: 150, xp: 300, growTime: 30000, color: '#311B92' },

    // --- Lendárias ---
    { id: 'dragon_fruit', name: 'Fruta do Dragão', rarity: Rarity.LEGENDARY, price: 500, xp: 1000, growTime: 60000, color: '#FF5252' },
    { id: 'stellar_seed', name: 'Semente Estelar', rarity: Rarity.LEGENDARY, price: 750, xp: 1500, growTime: 90000, color: '#FFD700' },

    // --- Míticas ---
    { id: 'void_lotus', name: 'Lótus do Vazio', rarity: Rarity.MYTHIC, price: 2500, xp: 5000, growTime: 120000, color: '#880E4F' },
    { id: 'galactic_cactus', name: 'Cacto Galáctico', rarity: Rarity.MYTHIC, price: 4000, xp: 8000, growTime: 180000, color: '#BA68C8' },

    // --- Secretas ---
    { id: 'omega_bloom', type: 'plant', name: 'Omega Bloom', rarity: Rarity.SECRET, price: 10000, xp: 25000, growTime: 300000, color: '#000000' },

    // --- Ferramentas & Upgrades ---
    { id: 'watering_can', type: 'tool', icon: '🚿', name: 'Regador de Zinco', rarity: Rarity.COMMON, price: 0, color: '#90A4AE', ignoreShop: true },
    { id: 'sprinkler', type: 'sprinkler', icon: '⛲', name: 'Regador Automático', rarity: Rarity.RARE, price: 500, color: '#78909C' },
    { id: 'farm_expansion', type: 'upgrade', icon: '📜', name: 'Escritura de Terras (+2)', rarity: Rarity.LEGENDARY, price: 2000, color: '#8D6E63' }
];

window.FAZENDINHA.Rarity = Rarity;
window.FAZENDINHA.PlantCatalog = PlantCatalog;
