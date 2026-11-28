// Hindari "formula injection" saat CSV dibuka di Excel
const aman = (v) => (typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v);
const sel = (v) => `"${String(aman(v ?? "")).replace(/"/g, '""')}"`;

export function unduhCsv(nama, header, baris) {
  const isi = [header, ...baris].map((r) => r.map(sel).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + isi], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  a.click();
  URL.revokeObjectURL(url);
}

export const slug = (s) => String(s).replace(/\W+/g, "_");
