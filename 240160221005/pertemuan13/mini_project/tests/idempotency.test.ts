import { api, uniqueEmail, SEEDED_DOSEN, cleanupTestData } from './helpers';

describe('Idempotency — test dapat dijalankan berulang dengan hasil sama', () => {
  afterAll(async () => {
    await cleanupTestData();
  });

  it('menjalankan flow yang sama dua kali menghasilkan hasil identik', async () => {
    const runFlow = async () => {
      const email = uniqueEmail('idem');

      const reg = await api.post('/auth/register').send({ email, password: 'password123' });
      const dup = await api.post('/auth/register').send({ email, password: 'password123' });
      const login = await api.post('/auth/login').send({ email, password: 'password123' });

      return { reg: reg.status, dup: dup.status, login: login.status };
    };

    const first = await runFlow();
    const second = await runFlow();

    // Hasil tiap run
    expect(first).toEqual({ reg: 201, dup: 409, login: 200 });
    expect(second).toEqual({ reg: 201, dup: 409, login: 200 });

    // Hasil run pertama == run kedua → idempotent
    expect(first).toEqual(second);
  });

  it('DELETE idempotent: 204 lalu 404 pada resource yang sama', async () => {
    const create = await api.post('/api/laboratorium').send({
      nama: 'Lab Test Idem Delete',
      kapasitas: 10,
      lokasi: 'Gedung Idem',
    });
    const id = create.body.data.id;

    const del1 = await api.delete(`/api/laboratorium/${id}`);
    const del2 = await api.delete(`/api/laboratorium/${id}`);

    expect(del1.status).toBe(204);
    expect(del2.status).toBe(404);
  });

  it('GET /api/laboratorium konsisten saat dipanggil berulang', async () => {
    const res1 = await api.get('/api/laboratorium');
    const res2 = await api.get('/api/laboratorium');
    const res3 = await api.get('/api/laboratorium');

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(res3.status).toBe(200);
    expect(res1.body.data).toEqual(res2.body.data);
    expect(res2.body.data).toEqual(res3.body.data);
  });

  it('Login berulang dengan kredensial sama hasilkan user id yang sama', async () => {
    const r1 = await api.post('/auth/login').send(SEEDED_DOSEN);
    const r2 = await api.post('/auth/login').send(SEEDED_DOSEN);

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r1.body.data.user.id).toBe(r2.body.data.user.id);
    expect(r1.body.data.user.email).toBe(r2.body.data.user.email);
  });
});