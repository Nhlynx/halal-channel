export const DUMMY_ULASAN = [
  {
    id: 'uls-demo-001',
    restoranId: 'dummy-kuliner-1',
    rating: 5,
    komentar: 'Makanannya enak, sertifikat BPJPH terpampang jelas di kasir dan staf sangat ramah.',
    fotoUlasan: null,
    createdAt: '2026-12-10T08:15:00.000Z',
    user: {
      id: 'usr-demo-002',
      namaLengkap: 'Siti Rahma',
      fotoProfil: null,
    },
  },
  {
    id: 'uls-demo-002',
    restoranId: 'dummy-kuliner-1',
    rating: 4,
    komentar: 'Tteokbokki dan bulgogi halal sangat cocok di lidah keluarga, tempatnya juga bersih.',
    fotoUlasan: null,
    createdAt: '2026-12-11T10:30:00.000Z',
    user: {
      id: 'usr-demo-003',
      namaLengkap: 'Budi Santoso',
      fotoProfil: null,
    },
  },
];

export const DUMMY_KOMENTAR = [
  {
    id: 'kmt-demo-001',
    tipeEntitas: 'Edukasi',
    entitasId: 'dummy-edu-1',
    isiKomentar: 'Penjelasan mengenai titik kritis gelatin dan emulsifier sangat mudah dipahami. Terima kasih tim!',
    createdAt: '2026-12-10T09:00:00.000Z',
    user: {
      id: 'usr-demo-002',
      namaLengkap: 'Siti Rahma',
      fotoProfil: null,
      role: { namaRole: 'User' },
    },
  },
  {
    id: 'kmt-demo-002',
    tipeEntitas: 'Edukasi',
    entitasId: 'dummy-edu-1',
    isiKomentar: 'Terima kasih atas apresiasinya! Jika ada pertanyaan seputar label halal produk impor, silakan tanyakan di sini.',
    createdAt: '2026-12-10T11:20:00.000Z',
    user: {
      id: 'usr-demo-admin',
      namaLengkap: 'Admin Halal Channel',
      fotoProfil: null,
      role: { namaRole: 'Admin' },
    },
  },
];

export const DUMMY_FAVORIT = [];
