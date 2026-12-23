// Pertemuan 15: siap menerima trafik hanya jika database bisa dibaca
export const susunKesiapan = async (cekDatabase: () => Promise<unknown>) => {
  let database = true;
  try {
    await cekDatabase();
  } catch {
    database = false;
  }
  return { status: database ? "siap" : "belum", pemeriksaan: { database } };
};
