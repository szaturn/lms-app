// Daftar jurusan yang tersedia saat membuat kelas. Ubah di sini jika ada jurusan baru.
export const JURUSAN = ["PPLG", "MPLB", "TJKT", "DKV", "BDR", "PERHOTELAN"];

// bg/fg = warna chip, solid = warna batang diagram. IPA/IPS dipertahankan untuk data kelas lama.
const WARNA = {
  PPLG: { bg: "#e3e7fb", fg: "#4a58d6", solid: "#3d2b66" },
  MPLB: { bg: "#fde9d2", fg: "#c5701b", solid: "#d9772b" },
  TJKT: { bg: "#d9f2df", fg: "#2f8f4e", solid: "#2f8f4e" },
  DKV: { bg: "#fbe3f0", fg: "#c0368a", solid: "#c0368a" },
  BDR: { bg: "#ece8fe", fg: "#6847f0", solid: "#7c5cfc" },
  PERHOTELAN: { bg: "#d5f0ee", fg: "#1f8a80", solid: "#1f8a80" },
  IPA: { bg: "#e3e7fb", fg: "#4a58d6", solid: "#3d2b66" },
  IPS: { bg: "#fde9d2", fg: "#c5701b", solid: "#d9772b" },
};
const NETRAL = { bg: "#f1f5f9", fg: "#475569", solid: "#94a3b8" };

export const warnaJurusan = (j) => WARNA[j] || NETRAL;

/** Urutkan: jurusan resmi sesuai daftar, sisanya (data lama) di belakang secara alfabet. */
export const urutJurusan = (a, b) => {
  const i = JURUSAN.indexOf(a), j = JURUSAN.indexOf(b);
  return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b);
};
