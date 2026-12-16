export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export class SlidingWindowRateLimiter {
  private readonly perMin: number;
  private readonly perHour: number;
  private readonly maxEntries: number;
  private readonly hits = new Map<string, number[]>();
  private readonly sweepTimer: ReturnType<typeof setInterval>;

  constructor(perMin: number, perHour: number, maxEntries = 10_000) {
    this.perMin = perMin;
    this.perHour = perHour;
    this.maxEntries = Math.max(100, maxEntries);
    this.sweepTimer = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    this.sweepTimer.unref();
  }

  check(key: string, nowMs = Date.now()): RateLimitResult {
    const hourAgo = nowMs - 3600_000;
    const minAgo = nowMs - 60_000;
    const existing = (this.hits.get(key) ?? []).filter((t) => t > hourAgo);

    const inLastMin = existing.filter((t) => t > minAgo);
    if (inLastMin.length >= this.perMin) {
      const oldest = inLastMin[0] ?? nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + 60_000 - nowMs) / 1000));
      this.hits.set(key, existing);
      return { allowed: false, retryAfterSec };
    }

    if (existing.length >= this.perHour) {
      const oldest = existing[0] ?? nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + 3600_000 - nowMs) / 1000));
      this.hits.set(key, existing);
      return { allowed: false, retryAfterSec };
    }

    if (!this.hits.has(key) && this.hits.size >= this.maxEntries) {
      this.cleanup(nowMs);
      while (this.hits.size >= this.maxEntries) {
        const oldestKey = this.hits.keys().next().value;
        if (oldestKey === undefined) break;
        this.hits.delete(oldestKey);
      }
    }

    existing.push(nowMs);
    this.hits.set(key, existing);

    return { allowed: true, retryAfterSec: 0 };
  }

  cleanup(nowMs = Date.now()): void {
    const hourAgo = nowMs - 3600_000;
    for (const [key, timestamps] of this.hits.entries()) {
      const fresh = timestamps.filter((t) => t > hourAgo);
      if (fresh.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, fresh);
      }
    }
  }

  close(): void {
    clearInterval(this.sweepTimer);
  }
}
