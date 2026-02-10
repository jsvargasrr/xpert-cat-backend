import request from 'supertest';
import { getTestApp } from '../setup/test-server';

describe('GET /api/breeds', () => {
  const app = getTestApp();

  it('debe responder 200 y array de razas (o vacío si API externa no disponible)', async () => {
    const res = await request(app).get('/api/breeds');
    expect([200, 502]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body).toHaveProperty('success', true);
      expect(Array.isArray(res.body.data)).toBe(true);
    }
  });
});
