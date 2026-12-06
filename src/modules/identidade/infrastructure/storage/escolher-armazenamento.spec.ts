import { describe, expect, it } from 'vitest';
import { deveUsarGcs } from './escolher-armazenamento';

describe('deveUsarGcs', () => {
  it('usa GCS com bucket e key/project, mesmo com UPLOADS_DIR noutro sítio', () => {
    expect(deveUsarGcs({ bucket: 'mayahtrip-users-hml', bucketPlaces: '', keyFile: '/k.json', projectId: '' })).toBe(true);
    expect(deveUsarGcs({ bucket: '', bucketPlaces: 'mayahtrip-places', keyFile: '', projectId: 'proj' })).toBe(true);
  });

  it('não usa GCS sem bucket ou sem credencial', () => {
    expect(deveUsarGcs({ bucket: '', bucketPlaces: '', keyFile: '/k.json', projectId: 'p' })).toBe(false);
    expect(deveUsarGcs({ bucket: 'b', bucketPlaces: '', keyFile: '', projectId: '' })).toBe(false);
  });
});
