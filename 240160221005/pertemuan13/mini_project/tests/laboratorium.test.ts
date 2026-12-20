import { api, cleanupTestData } from './helpers';

describe('POST /api/laboratorium', () => {
  afterEach(async () => {
    await cleanupTestData();
  });

  // ✅ POSITIVE
  it('201 — membuat laboratorium dengan data valid', async () => {
    const res = await api.post('/api/laboratorium').send({
      nama: 'Lab Test Uji Positif',
      kapasitas: 30,
      lokasi: 'Gedung Z Lantai 1',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      nama: 'Lab Test Uji Positif',
      kapasitas: 30,
      lokasi: 'Gedung Z Lantai 1',
    });
    expect(res.headers['location']).toMatch(/^\/api\/laboratorium\/\d+$/);
  });

  // ❌ NEGATIVE 1: tipe kapasitas salah (string, bukan number)
  it('400 — kapasitas bertipe string ditolak', async () => {
    const res = await api.post('/api/laboratorium').send({
      nama: 'Lab Test Uji',
      kapasitas: '30',
      lokasi: 'Gedung Z',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'kapasitas' }),
      ]),
    );
  });

  // ❌ NEGATIVE 2: field yang tidak dikenali
  it('400 — field tidak dikenali ditolak', async () => {
    const res = await api.post('/api/laboratorium').send({
      nama: 'Lab Test Uji',
      kapasitas: 30,
      lokasi: 'Gedung Z',
      hacker: 'true',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/laboratorium/:id', () => {
  // ✅ POSITIVE — ambil data yang valid (id=1 dari seed)
  it('200 — detail laboratorium ditemukan', async () => {
    const listRes = await api.get('/api/laboratorium');
    const firstId = listRes.body.data[0].id;

    const res = await api.get(`/api/laboratorium/${firstId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(firstId);
  });

  // ❌ NEGATIVE 1: id tidak ditemukan
  it('404 — id tidak ditemukan', async () => {
    const res = await api.get('/api/laboratorium/999999');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  // ❌ NEGATIVE 2: id bukan bilangan bulat positif
  it('400 — id bukan bilangan bulat positif', async () => {
    const res = await api.get('/api/laboratorium/abc');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
  });
});

describe('DELETE /api/laboratorium/:id', () => {
  afterEach(async () => {
    await cleanupTestData();
  });

  // ✅ POSITIVE
  it('204 — hapus laboratorium berhasil (tanpa body)', async () => {
    const create = await api.post('/api/laboratorium').send({
      nama: 'Lab Test Uji Delete',
      kapasitas: 20,
      lokasi: 'Gedung Z',
    });
    const id = create.body.data.id;

    const res = await api.delete(`/api/laboratorium/${id}`);

    expect(res.status).toBe(204);
    expect(res.text).toBe('');
  });

  // ❌ NEGATIVE 1: hapus resource yang tidak ada
  it('404 — hapus id yang tidak ada', async () => {
    const res = await api.delete('/api/laboratorium/999999');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  // ❌ NEGATIVE 2: hapus dengan id tidak valid
  it('400 — hapus id tidak valid', async () => {
    const res = await api.delete('/api/laboratorium/abc');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
  });
});