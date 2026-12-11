
import { isIP } from 'node:net';
import { normalizeIp } from '@nestjs/throttler';

export function getThrottlerTracker(req: Record<string, any>): string {
  const cloudflareIp = req.headers?.['cf-connecting-ip'];

  if (typeof cloudflareIp === 'string' && isIP(cloudflareIp.trim())) {
    return normalizeIp(cloudflareIp.trim());
  }

  if (typeof req.ip === 'string' && isIP(req.ip.trim())) {
    return normalizeIp(req.ip.trim());
  }

  return 'unknown';
}
