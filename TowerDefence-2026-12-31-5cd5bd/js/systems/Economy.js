(function (BD) {
  BD.CoinManager = class CoinManager {
    constructor(bus) { this.bus = bus; this.coins = 0; }
    reset(n) { this.coins = n; this.bus.emit('coins', n, 0); }
    add(n) { this.coins += n; this.bus.emit('coins', this.coins, n); }
    canAfford(n) { return this.coins >= n; }
    spend(n) { if (this.coins < n) return false; this.coins -= n; this.bus.emit('coins', this.coins, -n); return true; }
  };
  BD.GardenHealth = class GardenHealth {
    constructor(bus) { this.bus = bus; this.max = this.hp = 1; }
    reset(max) { this.max = this.hp = max; this.bus.emit('garden', this.hp, this.max, 0); }
    get ratio() { return this.hp / this.max; }
    damage(n) { if (this.hp <= 0) return; this.hp = Math.max(0, this.hp - n); this.bus.emit('garden', this.hp, this.max, -n); if (this.hp === 0) this.bus.emit('gardenDestroyed'); }
    heal(n) { this.hp = Math.min(this.max, this.hp + n); this.bus.emit('garden', this.hp, this.max, n); }
  };
})(globalThis.BD);
