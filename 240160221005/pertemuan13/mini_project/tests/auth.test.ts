import { api, ensureSeeded, uniqueEmail, SEEDED_DOSEN } from './helpers';

describe('POST /auth/register', () => {
  beforeAll(async () => {
    await ensureSeeded();
  });

  // ✅ POSITIVE
  it('201 — membuat user dengan data valid', async () => {
    const email = uniqueEmail('reg');
    const res = await api.post('/auth/register').send({
      email,
      password: 'password123',
      name: 'Test User',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.user.role).toBe('MAHASISWA');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  // ❌ NEGATIVE 1: format email tidak valid
  it('400 — email tidak valid', async () => {
    const res = await api.post('/auth/register').send({
      email: 'bukan-email',
      password: 'password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'email' }),
      ]),
    );
  });

  // ❌ NEGATIVE 2: field role ditolak (tidak dapat dipilih via endpoint publik)
  it('400 — field role ditolak', async () => {
    const email = uniqueEmail('reg');
    const res = await api.post('/auth/register').send({
      email,
      password: 'password123',
      role: 'DOSEN',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: expect.stringContaining('role') }),
      ]),
    );
  });
});

describe('POST /auth/login', () => {
  beforeAll(async () => {
    await ensureSeeded();
  });

  // ✅ POSITIVE
  it('200 — login dengan kredensial benar mengembalikan token', async () => {
    const res = await api.post('/auth/login').send(SEEDED_DOSEN);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(SEEDED_DOSEN.email);
    expect(res.body.data.user.role).toBe('DOSEN');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  // ❌ NEGATIVE 1: password salah
  it('401 — password salah', async () => {
    const res = await api.post('/auth/login').send({
      email: SEEDED_DOSEN.email,
      password: 'salah-banget',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('UNAUTHORIZED');
    expect(res.body.message).toBe('Email atau password salah');
  });

  // ❌ NEGATIVE 2: email format tidak valid
  it('400 — email tidak valid', async () => {
    const res = await api.post('/auth/login').send({
      email: 'bukan-email',
      password: 'password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});