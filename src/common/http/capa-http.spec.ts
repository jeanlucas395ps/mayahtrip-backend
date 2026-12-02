import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { responderCapa } from './capa-http';

describe('responderCapa (KAN-137)', () => {
  const bytes = Buffer.from('jpeg-bytes-de-capa');
  const etag = `"${createHash('sha256').update(bytes).digest('hex')}"`;

  it('define ETag forte e envia o corpo', () => {
    const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), send: vi.fn(), end: vi.fn() };
    responderCapa({ headers: {} } as never, res as never, { bytes, mime: 'image/jpeg' });
    expect(res.setHeader).toHaveBeenCalledWith('ETag', etag);
    expect(etag.startsWith('W/')).toBe(false);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith(bytes);
  });

  it('responde 304 quando If-None-Match casa', () => {
    const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), send: vi.fn(), end: vi.fn() };
    responderCapa({ headers: { 'if-none-match': etag } } as never, res as never, { bytes, mime: 'image/jpeg' });
    expect(res.status).toHaveBeenCalledWith(304);
    expect(res.end).toHaveBeenCalledOnce();
    expect(res.send).not.toHaveBeenCalled();
  });
});
