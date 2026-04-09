/**
 * EventBus - Global Namespace version for compatibility
 */
window.FAZENDINHA = window.FAZENDINHA || {};

class EventBus {
    constructor() {
        this.listeners = {};
    }

    subscribe(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    publish(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
}

window.FAZENDINHA.events = new EventBus();
