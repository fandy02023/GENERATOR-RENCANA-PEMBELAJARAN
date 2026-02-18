
export type Jenjang = 'SD' | 'SMP' | 'SMA';

export interface RubrikItem {
  aspek: string;
  baruBerkembang: string;
  layak: string;
  cakap: string;
  mahir: string;
}

export interface FormData {
  namaSatuanPendidikan: string;
  namaGuru: string;
  nipGuru: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  tahunPelajaran: string;
  jenjang: Jenjang;
  kelas: string;
  mataPelajaran: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  kktp: string;
  materiPelajaran: string;
  praktikPedagogis: string[];
  jumlahPertemuan: number;
  dimensiLulusan: string[];
}

export interface GeneratedContent {
  identifikasi: {
    siswa: string;
  };
  desain: {
    kemitraan: string;
    lingkungan: string;
    pemanfaatanDigital: string;
  };
  pengalaman: {
    pendahuluan: string;
    memahami: string;
    mengaplikasi: string;
    refleksi: string;
    penutup: string;
  };
  asesmen: {
    awal: string;
    proses: string;
    akhir: string;
  };
  lkpd: {
    judulAktivitas: string;
    tujuanEksplorasi: string;
    petunjukKerja: string;
    ruangIde: string;
  };
  rubrik: RubrikItem[];
}

export const DIMENSI_OPTIONS = [
  'Keimanan & Ketakwaan terhadap Tuhan Yang Maha Esa',
  'Kewargaan',
  'Penalaran Kritis',
  'Kreativitas',
  'Kolaborasi',
  'Kemandirian',
  'Kesehatan',
  'Komunikasi'
];

export const PEDAGOGIS_OPTIONS = [
  'Inkuiri-Discovery Learning',
  'PjBL',
  'Problem Based Learning',
  'Game Based Learning',
  'Station Learning'
];

export const JENJANG_MAP: Record<Jenjang, string[]> = {
  'SD': ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'],
  'SMP': ['Kelas 7', 'Kelas 8', 'Kelas 9'],
  'SMA': ['Kelas 10', 'Kelas 11', 'Kelas 12']
};
