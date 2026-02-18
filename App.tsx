
import React, { useState, useRef, useEffect } from 'react';
import { FormData, Jenjang, DIMENSI_OPTIONS, JENJANG_MAP, GeneratedContent, PEDAGOGIS_OPTIONS, RubrikItem } from './types';
import { generateLessonPlan } from './geminiService';

interface SavedPlan {
  id: string;
  timestamp: number;
  displayName: string;
  formData: FormData;
  result: GeneratedContent | null;
}

// Komponen Tabel untuk Output Profesional
const TableSectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <tr style={{ backgroundColor: '#f1f5f9' }}>
    <td colSpan={2} style={{ border: '2px solid black', padding: '12px 16px', textAlign: 'left', fontWeight: '900', textTransform: 'uppercase', fontSize: '14px', letterSpacing: '0.05em' }}>
      {title}
    </td>
  </tr>
);

const TableRow: React.FC<{ label: string; content: React.ReactNode }> = ({ label, content }) => (
  <tr className="flex flex-col sm:table-row border-b sm:border-b-0 border-black">
    <td className="w-full sm:w-[30%] bg-[#fafafa] sm:bg-[#fafafa] font-bold text-left align-top p-3 sm:p-[12px] border-x sm:border-[2px] border-black text-sm sm:text-base">
      {label}
    </td>
    <td className="w-full sm:w-[70%] text-justify leading-relaxed align-top p-3 sm:p-[12px] border-x sm:border-[2px] border-black whitespace-pre-wrap text-sm sm:text-base">
      {content}
    </td>
  </tr>
);

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [showSavedList, setShowSavedList] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    namaSatuanPendidikan: '',
    namaGuru: '',
    nipGuru: '',
    namaKepalaSekolah: '',
    nipKepalaSekolah: '',
    tahunPelajaran: '2024/2025',
    jenjang: 'SD',
    kelas: 'Kelas 1',
    mataPelajaran: '',
    capaianPembelajaran: '',
    tujuanPembelajaran: '',
    kktp: '',
    materiPelajaran: '',
    praktikPedagogis: [],
    jumlahPertemuan: 1,
    dimensiLulusan: []
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const resultsAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('generator_rencana_saved');
    if (stored) {
      try {
        setSavedPlans(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved plans", e);
      }
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'jenjang') {
        newData.kelas = JENJANG_MAP[value as Jenjang][0];
      }
      if (name === 'jumlahPertemuan') {
        const val = parseInt(value) || 1;
        newData.jumlahPertemuan = Math.max(1, val);
      }
      return newData;
    });
  };

  const handleCheckboxChange = (dimensi: string) => {
    setFormData(prev => {
      const current = prev.dimensiLulusan;
      if (current.includes(dimensi)) {
        return { ...prev, dimensiLulusan: current.filter(d => d !== dimensi) };
      } else {
        return { ...prev, dimensiLulusan: [...current, dimensi] };
      }
    });
  };

  const handlePedagogisCheckboxChange = (opt: string) => {
    setFormData(prev => {
      const current = prev.praktikPedagogis;
      if (current.includes(opt)) {
        return { ...prev, praktikPedagogis: current.filter(p => p !== opt) };
      } else {
        return { ...prev, praktikPedagogis: [...current, opt] };
      }
    });
  };

  const isFormValid = () => {
    return (
      formData.namaSatuanPendidikan &&
      formData.namaGuru &&
      formData.nipGuru &&
      formData.namaKepalaSekolah &&
      formData.nipKepalaSekolah &&
      formData.tahunPelajaran &&
      formData.mataPelajaran &&
      formData.capaianPembelajaran &&
      formData.tujuanPembelajaran &&
      formData.kktp &&
      formData.materiPelajaran &&
      formData.praktikPedagogis.length > 0 &&
      formData.dimensiLulusan.length > 0
    );
  };

  const handleGenerate = async () => {
    if (!isFormValid()) {
      alert("Mohon lengkapi semua data wajib sebelum generate.");
      return;
    }
    setLoading(true);
    setResult(null);
    setIsPreviewMode(false);
    try {
      const generated = await generateLessonPlan(formData);
      setResult(generated);
      setTimeout(() => resultsAreaRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Terjadi kesalahan saat membuat rencana pembelajaran. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    setResult(null);
    setIsPreviewMode(true);
    setTimeout(() => resultsAreaRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleCopy = async () => {
    if (!contentRef.current) return;
    try {
      const range = document.createRange();
      range.selectNode(contentRef.current);
      const selection = window.getSelection();
      if (!selection) return;
      selection.removeAllRanges();
      selection.addRange(range);
      const success = document.execCommand('copy');
      selection.removeAllRanges();
      if (success) {
        alert("Seluruh dokumen berhasil disalin ke clipboard!");
      } else {
        throw new Error('Copy command failed');
      }
    } catch (err) {
      console.error("Gagal menyalin:", err);
      alert("Gagal menyalin secara otomatis.");
    }
  };

  const handleDownloadWord = () => {
    if (!contentRef.current) return;
    
    const htmlContent = contentRef.current.innerHTML;
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Rencana Pembelajaran</title>
        <style>
          table { border-collapse: collapse; width: 100%; border: 1px solid black; }
          td, th { border: 1px solid black; padding: 8px; font-family: "Times New Roman", Times, serif; }
          .font-bold { font-weight: bold; }
          .uppercase { text-transform: uppercase; }
          .text-center { text-align: center; }
          .text-justify { text-align: justify; }
          h1, h2, h3 { font-family: "Times New Roman", Times, serif; }
          .page-break { page-break-before: always; }
          /* Preserve minimal layout for boxes */
          .border-dashed { border-style: dashed !important; border-width: 2px !important; }
        </style>
      </head>
      <body>
    `;
    const footer = "</body></html>";
    const fullHtml = header + htmlContent + footer;

    const blob = new Blob(['\ufeff', fullHtml], {
      type: 'application/msword'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RPP_${formData.mataPelajaran}_${formData.kelas}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveResult = () => {
    if (!result) {
      alert("Hanya hasil generate AI yang dapat disimpan ke riwayat.");
      return;
    }
    const name = prompt("Beri nama untuk menyimpan hasil ini:", `${formData.mataPelajaran} - ${formData.kelas}`);
    if (!name) return;
    const newPlan: SavedPlan = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      displayName: name,
      formData: { ...formData },
      result: result
    };
    const updated = [newPlan, ...savedPlans];
    setSavedPlans(updated);
    localStorage.setItem('generator_rencana_saved', JSON.stringify(updated));
    alert("Hasil berhasil disimpan ke riwayat.");
  };

  const handleLoadPlan = (plan: SavedPlan) => {
    setFormData(plan.formData);
    setResult(plan.result);
    setIsPreviewMode(false);
    setShowSavedList(false);
    setTimeout(() => resultsAreaRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Hapus rencana dari riwayat?")) return;
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem('generator_rencana_saved', JSON.stringify(updated));
  };

  const renderTableContent = (aiData: GeneratedContent | null) => {
    const isAiField = (field: string) => (
      <span className="flex items-center gap-2 text-blue-500 font-medium italic opacity-70 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 text-xs sm:text-sm">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-pulse shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M11.3 1.047a1 1 0 00-1.2 0l-6.8 5.6A1 1 0 003.8 8.15l1.4 8.4a1 1 0 00.99.835h7.62a1 1 0 00.99-.835l1.4-8.4a1 1 0 00-.5-1.503l-6.8-5.6zM11 15.5a1 1 0 11-2 0 1 1 0 012 0zm-1-3.75a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
        </svg>
        {field} akan disusun oleh AI
      </span>
    );

    return (
      <div className="w-full max-w-[800px] mx-auto text-black" style={{ fontFamily: 'Times New Roman, serif' }}>
        {/* HALAMAN UTAMA: RENCANA PEMBELAJARAN */}
        <div className="text-center mb-8">
          <h1 className="font-bold text-base sm:text-lg uppercase m-0 leading-tight">RENCANA PEMBELAJARAN MENDALAM</h1>
          <p className="font-bold text-sm sm:text-base uppercase my-1">TAHUN PELAJARAN {formData.tahunPelajaran}</p>
          <hr className="border-none border-t-[3px] border-black border-double w-full my-3" />
        </div>

        <table className="w-full border-collapse border-[2px] border-black mb-10">
          <tbody className="flex flex-col sm:table-row-group">
            <TableSectionHeader title="I. IDENTITAS" />
            <TableRow label="Satuan Pendidikan" content={formData.namaSatuanPendidikan || "..."} />
            <TableRow label="Mata Pelajaran" content={formData.mataPelajaran || "..."} />
            <TableRow label="Kelas / Semester" content={formData.kelas} />
            <TableRow label="Alokasi Waktu" content={`${formData.jumlahPertemuan} Pertemuan`} />

            <TableSectionHeader title="II. IDENTIFIKASI" />
            <TableRow label="Profil Siswa" content={aiData ? aiData.identifikasi.siswa : isAiField("Analisis Karakteristik Siswa")} />
            <TableRow label="Materi" content={formData.materiPelajaran || "..."} />
            <TableRow label="Dimensi Profil Lulusan" content={formData.dimensiLulusan.join(', ') || "..."} />

            <TableSectionHeader title="III. DESAIN PEMBELAJARAN" />
            <TableRow label="Tujuan Pembelajaran" content={formData.tujuanPembelajaran || "..."} />
            <TableRow label="KKTP" content={formData.kktp || "..."} />
            <TableRow label="Pedagogis" content={formData.praktikPedagogis.join(', ') || "..."} />
            <TableRow label="Kemitraan" content={aiData ? aiData.desain.kemitraan : isAiField("Strategi Kemitraan")} />
            <TableRow label="Lingkungan" content={aiData ? aiData.desain.lingkungan : isAiField("Pengaturan Lingkungan")} />
            <TableRow label="Teknologi Digital" content={aiData ? aiData.desain.pemanfaatanDigital : isAiField("Integrasi IT")} />

            <TableSectionHeader title="IV. PENGALAMAN BELAJAR" />
            <TableRow label="Pendahuluan" content={aiData ? aiData.pengalaman.pendahuluan : isAiField("Kegiatan Awal")} />
            <TableRow label="Inti (Memahami)" content={aiData ? aiData.pengalaman.memahami : isAiField("Fase Memahami")} />
            <TableRow label="Inti (Mengaplikasi)" content={aiData ? aiData.pengalaman.mengaplikasi : isAiField("Fase Aplikasi")} />
            <TableRow label="Inti (Refleksi)" content={aiData ? aiData.pengalaman.refleksi : isAiField("Fase Refleksi")} />
            <TableRow label="Penutup" content={aiData ? aiData.pengalaman.penutup : isAiField("Kegiatan Akhir")} />

            <TableSectionHeader title="V. ASESMEN PEMBELAJARAN" />
            <TableRow label="Asesmen Awal" content={aiData ? aiData.asesmen.awal : isAiField("Asesmen Diagnostik")} />
            <TableRow label="Asesmen Proses" content={aiData ? aiData.asesmen.proses : isAiField("Asesmen Formatif")} />
            <TableRow label="Asesmen Akhir (Postes)" content={aiData ? aiData.asesmen.akhir : isAiField("Daftar Soal Postes untuk KKTP")} />
          </tbody>
        </table>

        {/* TANDA TANGAN */}
        <div className="flex flex-col sm:flex-row justify-between mt-12 mb-20 gap-10 sm:gap-4">
          <div className="text-left w-full sm:w-[45%]">
            <p className="m-0 text-sm">Mengetahui,</p>
            <p className="m-0 mb-20 text-sm">Kepala Sekolah</p>
            <p className="font-bold underline m-0 uppercase text-sm">{formData.namaKepalaSekolah || "..."}</p>
            <p className="m-0 text-sm">NIP. {formData.nipKepalaSekolah || "..."}</p>
          </div>
          <div className="text-left w-full sm:w-[45%]">
            <p className="m-0 text-sm">............................., ............ 20...</p>
            <p className="m-0 mb-20 text-sm">Guru Mata Pelajaran</p>
            <p className="font-bold underline m-0 uppercase text-sm">{formData.namaGuru || "..."}</p>
            <p className="m-0 text-sm">NIP. {formData.nipGuru || "..."}</p>
          </div>
        </div>

        {/* LAMPIRAN 1: LKPD */}
        <div className="page-break-before-always border-t-2 border-dashed border-black pt-10 mt-10">
          <div className="text-center mb-8">
            <h2 className="font-bold text-base sm:text-lg uppercase m-0 leading-tight">LAMPIRAN 1: LEMBAR KERJA PESERTA DIDIK (LKPD)</h2>
            <div className="my-4 border border-black p-3 text-left text-sm">
              <p className="mb-1"><strong>Nama Siswa :</strong> ............................................................</p>
              <p className="mb-1"><strong>Kelas :</strong> {formData.kelas}</p>
              <p><strong>Mata Pelajaran :</strong> {formData.mataPelajaran}</p>
            </div>
          </div>
          
          <div className="border-[2px] border-black bg-white overflow-hidden">
            <div className="border-b border-black p-4 bg-slate-50">
              <h3 className="m-0 mb-1 text-sm font-bold uppercase">I. Judul Aktivitas</h3>
              <p className="m-0 text-sm">{aiData ? aiData.lkpd.judulAktivitas : isAiField("Judul Kegiatan")}</p>
            </div>
            <div className="border-b border-black p-4">
              <h3 className="m-0 mb-1 text-sm font-bold uppercase">II. Tujuan Eksplorasi</h3>
              <p className="m-0 text-sm text-justify">{aiData ? aiData.lkpd.tujuanEksplorasi : isAiField("Tujuan Eksplorasi")}</p>
            </div>
            <div className="border-b border-black p-4 bg-slate-50">
              <h3 className="m-0 mb-1 text-sm font-bold uppercase">III. Petunjuk Kerja</h3>
              <div className="m-0 text-sm text-justify whitespace-pre-wrap leading-relaxed">
                {aiData ? aiData.lkpd.petunjukKerja : isAiField("Langkah-langkah Kerja")}
              </div>
            </div>
            <div className="p-4">
              <h3 className="m-0 mb-2 text-sm font-bold uppercase">IV. Ruang Ide & Temuan Kreatif</h3>
              <p className="m-0 mb-4 text-[12px] italic text-gray-500">
                {aiData ? aiData.lkpd.ruangIde : "Silakan tuangkan hasil pengamatan, ide, atau temuan kreatifmu pada kotak di bawah ini:"}
              </p>
              <div className="border-2 border-dashed border-slate-300 min-h-[300px] p-4 bg-white relative">
                <div className="absolute top-2 right-2 text-[10px] text-slate-300 font-bold uppercase tracking-widest">Kotak Eksplorasi Siswa</div>
                <div className="h-full w-full bg-[linear-gradient(#f1f5f9_1px,transparent_1px)] bg-[length:100%_2rem]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* LAMPIRAN 2: RUBRIK PENILAIAN (Tabel) */}
        <div className="page-break-before-always border-t-2 border-dashed border-black pt-10 mt-10">
          <div className="text-center mb-8">
            <h2 className="font-bold text-base sm:text-lg uppercase m-0 leading-tight">LAMPIRAN 2: RUBRIK PENILAIAN</h2>
            <p className="text-sm mt-2 font-medium">Berdasarkan Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border-[2px] border-black text-[11px] sm:text-xs">
              <thead>
                <tr className="bg-slate-100 font-bold uppercase text-center">
                  <th className="border border-black p-2 w-[20%]">Kriteria / Aspek</th>
                  <th className="border border-black p-2 w-[20%]">Baru Berkembang</th>
                  <th className="border border-black p-2 w-[20%]">Layak</th>
                  <th className="border border-black p-2 w-[20%]">Cakap</th>
                  <th className="border border-black p-2 w-[20%]">Mahir</th>
                </tr>
              </thead>
              <tbody>
                {aiData ? aiData.rubrik.map((item, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="border border-black p-2 font-bold bg-slate-50">{item.aspek}</td>
                    <td className="border border-black p-2">{item.baruBerkembang}</td>
                    <td className="border border-black p-2">{item.layak}</td>
                    <td className="border border-black p-2">{item.cakap}</td>
                    <td className="border border-black p-2">{item.mahir}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="border border-black p-4 text-center italic text-blue-500">
                      Tabel Rubrik akan disusun secara otomatis oleh AI...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-8 border border-black p-4">
             <p className="font-bold mb-4 text-sm uppercase">Interpretasi Hasil Penilaian:</p>
             <ul className="list-disc ml-5 text-sm space-y-1">
               <li><strong>0 - 40%:</strong> Belum mencapai, remedial di seluruh bagian</li>
               <li><strong>41 - 65%:</strong> Belum mencapai ketuntasan, remedial di bagian yang diperlukan</li>
               <li><strong>66 - 85%:</strong> Sudah mencapai ketuntasan, tidak perlu remedial</li>
               <li><strong>86 - 100%:</strong> Sudah mencapai ketuntasan, perlu pengayaan atau tantangan lebih</li>
             </ul>
          </div>
          
          <div className="mt-8 border border-black p-4">
             <p className="font-bold mb-4 text-sm uppercase">Catatan Refleksi Guru:</p>
             <div className="border-b border-black h-6 mb-3"></div>
             <div className="border-b border-black h-6"></div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-6 sm:py-12 px-4 sm:px-6 lg:px-8 bg-slate-100">
      <div className="max-w-5xl mx-auto bg-white shadow-2xl rounded-2xl sm:rounded-3xl overflow-hidden mb-8 no-print border border-slate-200">
        <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-6 sm:p-10 text-center relative">
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight uppercase leading-tight">Generator Rencana Pembelajaran</h1>
          <p className="text-blue-100 mt-3 text-sm sm:text-lg font-medium opacity-90 italic">Deep Learning Lesson Plan Specialist</p>
          
          <button onClick={() => setShowSavedList(!showSavedList)} className="mt-4 sm:mt-0 sm:absolute sm:top-10 sm:right-10 bg-white/10 hover:bg-white/20 text-white p-3 rounded-xl border border-white/20 backdrop-blur-md flex items-center justify-center gap-2 font-bold text-xs uppercase shadow-lg transition-all active:scale-95 w-full sm:w-auto">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
            </svg>
            Riwayat
          </button>
        </div>

        {showSavedList && (
          <div className="p-4 sm:p-8 bg-slate-50 border-b-2 border-slate-200 animate-in fade-in slide-in-from-top duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Arsip Rencana</h3>
              <button onClick={() => setShowSavedList(false)} className="text-slate-400 hover:text-slate-600 font-bold transition-colors text-2xl">×</button>
            </div>
            {savedPlans.length === 0 ? <p className="text-center py-10 text-slate-400 font-medium italic">Belum ada rencana tersimpan di riwayat.</p> : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedPlans.map(plan => (
                  <div key={plan.id} onClick={() => handleLoadPlan(plan)} className="group bg-white p-5 rounded-2xl border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <h4 className="font-black text-slate-800 uppercase text-xs mb-1 line-clamp-1">{plan.displayName}</h4>
                    <p className="text-[10px] text-slate-400 font-bold">{new Date(plan.timestamp).toLocaleDateString('id-ID')}</p>
                    <button onClick={(e) => handleDeletePlan(plan.id, e)} className="absolute top-4 right-4 p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); handleGenerate(); }} className="p-6 sm:p-10 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="flex items-center gap-3 font-bold text-gray-800 text-lg sm:text-xl border-b-2 border-blue-500 pb-3"><span className="w-2 h-8 bg-blue-600 rounded-full"></span>Identitas Pendidik</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Satuan Pendidikan *</label>
                  <input required placeholder="Nama Sekolah" name="namaSatuanPendidikan" value={formData.namaSatuanPendidikan} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Nama Guru *</label>
                    <input required placeholder="Nama Lengkap" name="namaGuru" value={formData.namaGuru} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">NIP *</label>
                    <input required placeholder="NIP" name="nipGuru" value={formData.nipGuru} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Kepala Sekolah *</label>
                    <input required placeholder="Nama Kepala Sekolah" name="namaKepalaSekolah" value={formData.namaKepalaSekolah} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">NIP Kepala Sekolah *</label>
                    <input required placeholder="NIP Kepala Sekolah" name="nipKepalaSekolah" value={formData.nipKepalaSekolah} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Tahun Pelajaran *</label>
                  <input required placeholder="Contoh: 2024/2025" name="tahunPelajaran" value={formData.tahunPelajaran} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="flex items-center gap-3 font-bold text-gray-800 text-lg sm:text-xl border-b-2 border-blue-500 pb-3"><span className="w-2 h-8 bg-blue-600 rounded-full"></span>Akademik</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Jenjang *</label>
                    <select name="jenjang" value={formData.jenjang} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none cursor-pointer text-sm">
                      <option value="SD">SD</option><option value="SMP">SMP</option><option value="SMA">SMA</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Kelas *</label>
                    <select name="kelas" value={formData.kelas} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none cursor-pointer text-sm">
                      {JENJANG_MAP[formData.jenjang].map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Mata Pelajaran *</label>
                  <input required placeholder="Nama Mata Pelajaran" name="mataPelajaran" value={formData.mataPelajaran} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-indigo-600 uppercase mb-1 ml-1">Jumlah Pertemuan *</label>
                  <input required type="number" min="1" placeholder="Jumlah kali tatap muka" name="jumlahPertemuan" value={formData.jumlahPertemuan} onChange={handleInputChange} className="w-full bg-white border-2 border-indigo-200 rounded-xl p-3 sm:p-4 focus:border-indigo-500 outline-none shadow-sm transition-all text-sm" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="flex items-center gap-3 font-bold text-gray-800 text-lg sm:text-xl border-b-2 border-blue-500 pb-3"><span className="w-2 h-8 bg-blue-600 rounded-full"></span>Isi Pembelajaran</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">CP (Capaian Pembelajaran) *</label>
                <textarea required placeholder="Masukkan kutipan CP" name="capaianPembelajaran" rows={3} value={formData.capaianPembelajaran} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Tujuan Pembelajaran *</label>
                  <textarea required placeholder="Tuliskan TP yang ingin dicapai" name="tujuanPembelajaran" rows={2} value={formData.tujuanPembelajaran} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">KKTP *</label>
                  <textarea required placeholder="Kriteria Ketercapaian" name="kktp" rows={2} value={formData.kktp} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Materi Pokok *</label>
              <input required placeholder="Judul Materi" name="materiPelajaran" value={formData.materiPelajaran} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 sm:p-4 focus:border-blue-500 outline-none transition-all text-sm" />
            </div>
            
            <label className="block text-xs font-black uppercase text-gray-500 mb-2">Pilih Praktik Pedagogis (Multi) *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3">
              {PEDAGOGIS_OPTIONS.map(opt => (
                <label key={opt} className={`flex items-center justify-center p-2 sm:p-3 rounded-xl border-2 cursor-pointer transition-all ${formData.praktikPedagogis.includes(opt) ? 'bg-blue-600 border-blue-600 text-white shadow-md transform -translate-y-0.5' : 'bg-white hover:border-blue-200 text-slate-600'}`}>
                  <input type="checkbox" className="hidden" checked={formData.praktikPedagogis.includes(opt)} onChange={() => handlePedagogisCheckboxChange(opt)} /><span className="text-[10px] font-bold text-center leading-tight">{opt}</span>
                </label>
              ))}
            </div>

            <label className="block text-xs font-black uppercase text-gray-500 mt-6 mb-2">Dimensi Profil Pelajar Pancasila / Lulusan *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {DIMENSI_OPTIONS.map(dim => (
                <label key={dim} className={`flex items-center justify-center p-2 sm:p-3 rounded-xl border-2 cursor-pointer transition-all ${formData.dimensiLulusan.includes(dim) ? 'bg-indigo-600 border-indigo-600 text-white shadow-md transform -translate-y-0.5' : 'bg-white hover:border-indigo-200 text-slate-600'}`}>
                  <input type="checkbox" className="hidden" checked={formData.dimensiLulusan.includes(dim)} onChange={() => handleCheckboxChange(dim)} /><span className="text-[10px] font-bold text-center leading-tight">{dim}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-10">
            <button type="submit" disabled={loading} className={`flex-[3] py-5 sm:py-6 rounded-2xl font-black text-white uppercase tracking-widest transition-all shadow-xl transform active:scale-95 text-sm sm:text-base ${loading ? 'bg-slate-400 cursor-wait' : 'bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-800 hover:to-indigo-900'}`}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Menyusun Rencana...
                </span>
              ) : 'Generate Rencana & LKPD'}
            </button>
            <button type="button" onClick={handlePreview} className="flex-1 py-5 sm:py-6 rounded-2xl bg-slate-700 text-white font-black uppercase hover:bg-slate-800 shadow-xl transition-all active:scale-95 text-sm sm:text-base">Pratinjau</button>
          </div>
        </form>
        <div className="p-6 text-center text-[10px] sm:text-xs font-medium text-slate-400 border-t border-slate-100 no-print italic">
          Generator Rencana Pembelajaran ini dibuat oleh Imran Tululi, S.Pd, M.Pd Pengawas SD Kabupaten Gorontalo
        </div>
      </div>

      <div ref={resultsAreaRef} className="scroll-mt-10">
        {(isPreviewMode || result) && (
          <div className="max-w-5xl mx-auto space-y-8 pb-24 animate-in fade-in slide-in-from-bottom duration-500">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 no-print bg-white/90 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 lg:sticky lg:top-4 z-50 shadow-lg">
              <div className="w-full">
                <h2 className="text-xl sm:text-2xl font-black text-slate-800 uppercase italic tracking-tighter">
                  {result ? 'Dokumen Berhasil Disusun' : 'Pratinjau Kerangka Dokumen'}
                </h2>
                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase mt-1">
                  {result ? 'Hasil Analisis AI Siap Digunakan' : 'Isi formulir untuk melengkapi bagian yang kosong'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                <button onClick={() => window.print()} className="flex-1 sm:flex-none bg-slate-800 text-white px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-md hover:bg-slate-900 transition-all active:scale-95">Cetak / PDF</button>
                <button onClick={handleDownloadWord} className="flex-1 sm:flex-none bg-emerald-700 text-white px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-md hover:bg-emerald-800 transition-all active:scale-95">Unduh Word</button>
                <button onClick={handleCopy} className="flex-1 sm:flex-none bg-blue-600 text-white px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-md hover:bg-blue-700 transition-all active:scale-95">Salin (Copy)</button>
                {result && (
                  <button onClick={handleSaveResult} className="flex-1 sm:flex-none bg-emerald-600 text-white px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-md hover:bg-emerald-700 transition-all active:scale-95">Simpan Riwayat</button>
                )}
              </div>
            </div>
            
            <div className="bg-white shadow-2xl border-2 border-slate-200 rounded-sm overflow-hidden relative">
              {isPreviewMode && !result && (
                <div className="absolute inset-0 pointer-events-none border-[12px] border-orange-400/20 z-10 flex items-center justify-center">
                  <div className="bg-orange-500 text-white px-6 py-2 sm:px-8 sm:py-3 rounded-full font-black uppercase text-base sm:text-xl rotate-12 shadow-2xl border-2 sm:border-4 border-white opacity-40">
                    Mode Pratinjau
                  </div>
                </div>
              )}
              <div ref={contentRef} className="p-4 sm:p-12 overflow-x-auto min-h-[600px] bg-white">
                {renderTableContent(result)}
              </div>
              <div className="p-6 sm:p-8 text-center text-[10px] text-gray-400 border-t border-gray-50 italic">
                Aplikasi ini dikembangkan oleh Imran Tululi, S.Pd, M.Pd - Pengawas SD Kabupaten Gorontalo
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
