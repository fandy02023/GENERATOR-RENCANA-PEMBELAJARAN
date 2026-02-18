
import { GoogleGenAI, Type } from "@google/genai";
import { FormData, GeneratedContent } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateLessonPlan = async (data: FormData): Promise<GeneratedContent> => {
  const prompt = `
    Anda adalah ahli desain kurikulum Deep Learning (Pembelajaran Mendalam) di Indonesia. 
    Tugas Anda: Buatlah Rencana Pembelajaran Mendalam, Lembar Kerja Peserta Didik (LKPD), dan Rubrik Penilaian yang komprehensif.
    
    KONTEKS INPUT:
    - Satuan Pendidikan: ${data.namaSatuanPendidikan}
    - Mata Pelajaran: ${data.mataPelajaran}
    - Kelas/Jenjang: ${data.kelas} (${data.jenjang})
    - Capaian Pembelajaran: ${data.capaianPembelajaran}
    - Tujuan Pembelajaran: ${data.tujuanPembelajaran}
    - Materi Utama: ${data.materiPelajaran}
    - KKTP (Kriteria Ketercapaian): ${data.kktp}
    - Praktik Pedagogis: ${data.praktikPedagogis.join(', ')}
    - JUMLAH PERTEMUAN: ${data.jumlahPertemuan} Pertemuan
    
    INSTRUKSI DETAIL:
    1. Pengalaman Belajar (Memahami, Mengaplikasi, Refleksi) sesuai prinsip Kesadaran, Kebermaknaan, dan Kegembiraan.
    2. PENTING: Karena jumlah pertemuan adalah ${data.jumlahPertemuan}, buatlah rincian langkah-langkah kegiatan yang logis untuk dibahas selama ${data.jumlahPertemuan} kali pertemuan tersebut.
    3. ASESMEN AKHIR: Anda WAJIB menyertakan minimal 5 soal postes yang dirancang khusus untuk mengukur ketercapaian KKTP.
    4. LKPD: Hasilkan Lembar Kerja Peserta Didik (LKPD) yang menarik dan menantang.
    5. RUBRIK PENILAIAN: Buatlah rubrik penilaian dalam bentuk ARRAY OBJEK. Rubrik harus mencakup kriteria penilaian yang selaras dengan KKTP dan level pencapaian: Baru Berkembang, Layak, Cakap, dan Mahir. Buat minimal 3-4 aspek penilaian.

    Format JSON yang diminta untuk field "rubrik":
    "rubrik": [
      {
        "aspek": "Nama Aspek/Kriteria",
        "baruBerkembang": "Deskripsi level baru berkembang",
        "layak": "Deskripsi level layak",
        "cakap": "Deskripsi level cakap",
        "mahir": "Deskripsi level mahir"
      }
    ]

    Format JSON Lengkap:
    {
      "identifikasi": { "siswa": "Analisis profil siswa" },
      "desain": { 
        "kemitraan": "Strategi pelibatan orang tua/ahli",
        "lingkungan": "Pengaturan fisik/digital kelas",
        "pemanfaatanDigital": "Strategi integrasi IT"
      },
      "pengalaman": {
        "pendahuluan": "Apersepsi & Motivasi untuk seluruh pertemuan",
        "memahami": "Langkah-langkah fase memahami",
        "mengaplikasi": "Langkah-langkah fase aplikasi",
        "refleksi": "Langkah-langkah fase refleksi",
        "penutup": "Kesimpulan & Doa"
      },
      "asesmen": {
        "awal": "Contoh pertanyaan pemantik",
        "proses": "Metode observasi",
        "akhir": "Instruksi tugas akhir DAN Daftar Soal Postes (min. 5 soal) untuk mengukur KKTP"
      },
      "lkpd": {
        "judulAktivitas": "Judul kegiatan yang menarik",
        "tujuanEksplorasi": "Apa yang ingin ditemukan siswa?",
        "petunjukKerja": "Langkah-langkah eksplorasi yang menantang",
        "ruangIde": "Pertanyaan pemantik atau instruksi untuk mengisi bagian temuan kreatif"
      },
      "rubrik": []
    }
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identifikasi: {
            type: Type.OBJECT,
            properties: { siswa: { type: Type.STRING } },
            required: ['siswa']
          },
          desain: {
            type: Type.OBJECT,
            properties: {
              kemitraan: { type: Type.STRING },
              lingkungan: { type: Type.STRING },
              pemanfaatanDigital: { type: Type.STRING }
            },
            required: ['kemitraan', 'lingkungan', 'pemanfaatanDigital']
          },
          pengalaman: {
            type: Type.OBJECT,
            properties: {
              pendahuluan: { type: Type.STRING },
              memahami: { type: Type.STRING },
              mengaplikasi: { type: Type.STRING },
              refleksi: { type: Type.STRING },
              penutup: { type: Type.STRING }
            },
            required: ['pendahuluan', 'memahami', 'mengaplikasi', 'refleksi', 'penutup']
          },
          asesmen: {
            type: Type.OBJECT,
            properties: {
              awal: { type: Type.STRING },
              proses: { type: Type.STRING },
              akhir: { type: Type.STRING }
            },
            required: ['awal', 'proses', 'akhir']
          },
          lkpd: {
            type: Type.OBJECT,
            properties: {
              judulAktivitas: { type: Type.STRING },
              tujuanEksplorasi: { type: Type.STRING },
              petunjukKerja: { type: Type.STRING },
              ruangIde: { type: Type.STRING }
            },
            required: ['judulAktivitas', 'tujuanEksplorasi', 'petunjukKerja', 'ruangIde']
          },
          rubrik: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                aspek: { type: Type.STRING },
                baruBerkembang: { type: Type.STRING },
                layak: { type: Type.STRING },
                cakap: { type: Type.STRING },
                mahir: { type: Type.STRING }
              },
              required: ['aspek', 'baruBerkembang', 'layak', 'cakap', 'mahir']
            }
          }
        },
        required: ['identifikasi', 'desain', 'pengalaman', 'asesmen', 'lkpd', 'rubrik']
      }
    }
  });

  return JSON.parse(response.text.trim());
};
