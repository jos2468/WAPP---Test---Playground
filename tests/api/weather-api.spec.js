const { test, expect, request } = require('@playwright/test');

test.describe('Weather API Tests', () => {
  let api;

  test.beforeAll(async () => {
    api = await request.newContext({
      baseURL: process.env.BASE_URL || 'http://localhost:3000'
    });
  });

  test('GET /api/weather returns valid data for a real city', async () => {
    const response = await api.get('/api/weather?city=Mexico City');
    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data).toHaveProperty('current');
    expect(data).toHaveProperty('location');
    expect(data.current).toHaveProperty('temp_c');
    expect(data.location.name).toBe("Mexico City");
  });

  test('GET /api/weather returns 400 if city param is missing', async () => {
    const response = await api.get('/api/weather');
    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.message).toContain('Se requiere la ciudad');
  });

  test('GET /api/weather returns 500 for invalid city name', async () => {
    const response = await api.get('/api/weather?city=asdfghjklqwerty');
    expect([400, 500]).toContain(response.status());

    const body = await response.json();
    expect(body.message).toMatch(/Error al obtener datos del clima|City not found/i);
  });
});
