import { api, uniqueEmail, SEEDED_DOSEN } from './helpers';

describe('Kontrak Response Error', () => {
  it('400 VALIDATION_ERROR — struktur response', async () => {
    const res = await api.post('/auth/register').send({ email: 'x', password: '1' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      success: false,
      code: 'VALIDATION_ERROR',
      message: expect.any(String),
      errors: expect.any(Array),
    });
    expect(res.body.errors.length).toBeGreaterThan(0);
    expect(res.body.errors[0]).toMatchObject({
      field: expect.any(String),
      message: expect.any(String),
    });
  });

  it('401 UNAUTHORIZED — struktur response', async () => {
    const res = await api.get('/protected/me');

    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({
      success: false,
      code: 'UNAUTHORIZED',
      message: expect.any(String),
    });
  });

  it('403 FORBIDDEN — struktur response', async () => {
    // Login mahasiswa, lalu akses /protected/pengguna (hanya DOSEN)
    const login = await api.post('/auth/login').send({
      email: 'mhs@kampus.ac.id',
      password: 'password123',
    });
    const token = login.body.data.token;

    const res = await api
      .get('/protected/pengguna')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({
      success: false,
      code: 'FORBIDDEN',
      message: expect.any(String),
    });
  });

  it('404 NOT_FOUND — struktur response', async () => {
    const res = await api.get('/route-tidak-ada');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      success: false,
      code: 'NOT_FOUND',
      message: expect.any(String),
    });
  });

  it('409 CONFLICT — struktur response (email duplikat)', async () => {
    const email = uniqueEmail('conflict');
    await api.post('/auth/register').send({ email, password: 'password123' });
    const res = await api.post('/auth/register').send({ email, password: 'password123' });

    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({
      success: false,
      code: 'CONFLICT',
      message: expect.any(String),
    });
  });

  it('Semua response error memiliki field "success: false" dan "code"', async () => {
    const cases = [
      api.post('/auth/register').send({ email: 'x', password: '1' }),
      api.get('/protected/me'),
      api.get('/route-tidak-ada'),
      api.get('/api/laboratorium/999999'),
      api.post('/auth/login').send({ email: SEEDED_DOSEN.email, password: 'wrong' }),
    ];

    const responses = await Promise.all(cases);
    for (const res of responses) {
      expect(res.body.success).toBe(false);
      expect(res.body.code).toEqual(expect.any(String));
      expect(res.body.message).toEqual(expect.any(String));
    }
  });
});