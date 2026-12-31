/* Rewarded video service. Swap the provider for an AdMob one later:
   provider = { isReady(placement): boolean, show(placement): Promise<boolean> }  // true = reward earned
   Ads only ever run from a button the player taps. */
(function (BD) {
  BD.RewardedAdManager = class RewardedAdManager {
    constructor(bus, provider) { this.bus = bus; this.provider = provider; this.used = new Set(); this.busy = false; }
    setProvider(p) { this.provider = p; }
    resetRun() { this.used.clear(); }
    available(placement) { return !this.busy && !this.used.has(placement) && this.provider.isReady(placement); }
    async request(placement) {
      if (!this.available(placement)) return false;
      this.busy = true; this.bus.emit('adOpened', placement); let ok = false;
      try { ok = await this.provider.show(placement); } catch (e) { ok = false; }
      this.busy = false; if (ok) this.used.add(placement); this.bus.emit('adClosed', placement, ok); return ok;
    }
  };
})(globalThis.BD);
