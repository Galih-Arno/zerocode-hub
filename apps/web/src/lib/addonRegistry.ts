export interface AddonItem {
  code: string;
  label: string;
  desc: string;
}

export const PRODUCT_ADDONS: Record<string, AddonItem[]> = {
  skola: [
    { code: "raporin", label: "RAPORIN (E-Rapor)", desc: "E-Rapor Kurikulum Merdeka & jurnal guru harian." },
    { code: "absensi", label: "Absensi & Presensi", desc: "Rekap kehadiran harian siswa & guru terpusat." },
    { code: "keuangan", label: "Keuangan & SPP", desc: "Tagihan SPP, pembayaran, dan buku kas sekolah." },
  ],
  kasirin: [
    { code: "pembukuan", label: "Pembukuan Kasir", desc: "Arus kas masuk/keluar, laba rugi, & tutup shift." },
    { code: "absensi", label: "Absensi Staf", desc: "Jadwal shift kerja & rekap kehadiran karyawan." },
    { code: "stok", label: "Stok & Resep", desc: "Kontrol bahan baku, HPP, dan peringatan stok menipis." },
  ],
  kantorin: [
    { code: "persuratan", label: "Arsip & Disposisi", desc: "Agenda surat masuk/keluar & pelacakan disposisi." },
    { code: "absensi", label: "Absensi Tim", desc: "Presensi staf & rekap lembur bulanan." },
  ],
};

export function getProductAddons(productSlug: string): AddonItem[] {
  return PRODUCT_ADDONS[productSlug.toLowerCase()] ?? [];
}
