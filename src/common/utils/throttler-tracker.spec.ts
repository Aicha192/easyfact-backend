
import { getThrottlerTracker } from './throttler-tracker';

describe('getThrottlerTracker', () => {
  it('should use a valid Cloudflare IP', () => {
    const req = {
      headers: {
        'cf-connecting-ip': '203.0.113.10',
      },
      ip: '10.0.0.1',
    };

    expect(getThrottlerTracker(req)).toBe('203.0.113.10');
  });

  it('should fall back to req.ip when Cloudflare IP is missing', () => {
    const req = {
      headers: {},
      ip: '192.168.1.10',
    };

    expect(getThrottlerTracker(req)).toBe('192.168.1.10');
  });

  it('should fall back to req.ip when Cloudflare IP is invalid', () => {
    const req = {
      headers: {
        'cf-connecting-ip': 'adresse-invalide',
      },
      ip: '192.168.1.20',
    };

    expect(getThrottlerTracker(req)).toBe('192.168.1.20');
  });

  it('should return unknown when no valid IP is available', () => {
    const req = {
      headers: {
        'cf-connecting-ip': 'adresse-invalide',
      },
      ip: 'adresse-invalide',
    };

    expect(getThrottlerTracker(req)).toBe('unknown');
  });

  it('should normalize IPv6 addresses', () => {
    const req = {
      headers: {
        'cf-connecting-ip': '2001:db8:abcd:1234:5678:90ab:cdef:1234',
      },
      ip: '127.0.0.1',
    };

    expect(getThrottlerTracker(req)).toBe('2001:db8:abcd:1234::/64');
  });
});
