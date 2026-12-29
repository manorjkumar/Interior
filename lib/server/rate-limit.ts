interface BucketEntry {
  timestamps: number[];
}

const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 60 * 1000;

export class ConsultationRateLimiter {
  private ipBuckets = new Map<string, BucketEntry>();
  private fingerprintBuckets = new Map<string, number>();

  checkIp(ip: string, now = Date.now()): {
    allowed: boolean;
    retryAfterSeconds?: number;
  } {
    const cutoff = now - IP_WINDOW_MS;
    const entry = this.ipBuckets.get(ip) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

    if (entry.timestamps.length >= IP_MAX_REQUESTS) {
      const oldest = entry.timestamps[0];
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + IP_WINDOW_MS - now) / 1000)
      );
      this.ipBuckets.set(ip, entry);
      return { allowed: false, retryAfterSeconds };
    }

    entry.timestamps.push(now);
    this.ipBuckets.set(ip, entry);
    return { allowed: true };
  }

  checkAndMarkDuplicate(
    email: string,
    phoneDigits: string,
    now = Date.now()
  ): boolean {
    const key = `${email.toLowerCase()}::${phoneDigits}`;
    const lastSeen = this.fingerprintBuckets.get(key);
    if (lastSeen && now - lastSeen < DUPLICATE_WINDOW_MS) {
      return true;
    }
    this.fingerprintBuckets.set(key, now);

    // Light cleanup so map stays bounded
    if (this.fingerprintBuckets.size > 500) {
      for (const [k, ts] of this.fingerprintBuckets.entries()) {
        if (now - ts >= DUPLICATE_WINDOW_MS) {
          this.fingerprintBuckets.delete(k);
        }
      }
    }
    return false;
  }

  reset() {
    this.ipBuckets.clear();
    this.fingerprintBuckets.clear();
  }
}

export const defaultRateLimiter = new ConsultationRateLimiter();

export function extractClientIp(headers: Headers): string {
  const netlifyIp = headers.get("x-nf-client-connection-ip");
  if (netlifyIp) return netlifyIp.trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}
