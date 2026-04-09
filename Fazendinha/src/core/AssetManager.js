/**
 * AssetManager - Texture Preloader
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class AssetManager {
    constructor() {
        this.images = {};
        this.sprites = [
            { id: 'alface', src: 'assets/alface.png' },
            { id: 'arvore', src: 'assets/arvore.png' },
            { id: 'jogador', src: 'assets/protagonista.png' },
            { id: 'regador', src: 'assets/regador.png' },
            { id: 'arbusto', src: 'assets/arbustos.png' }
        ];
        this.loaded = 0;
    }

    loadAll(callback) {
        if (this.sprites.length === 0) {
            callback();
            return;
        }

        this.sprites.forEach(sprite => {
            const img = new Image();
            img.onload = () => {
                this.loaded++;
                if (this.loaded === this.sprites.length) {
                    callback();
                }
            };
            img.onerror = () => {
                console.warn(`Failed to load sprite: ${sprite.src}`);
                this.loaded++;
                if (this.loaded === this.sprites.length) {
                    callback();
                }
            };
            img.src = sprite.src;
            this.images[sprite.id] = img;
        });
    }

    get(id) {
        return this.images[id];
    }
}

window.FAZENDINHA.AssetManager = AssetManager;
