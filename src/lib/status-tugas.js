/** Status tugas dari sudut pandang siswa */
export function statusTugas(t, sub, now = new Date()) {
  if (sub?.nilai != null) return { kode: "dinilai", label: `Dinilai · ${sub.nilai}/${t.nilaiMaks}`, kelas: "bg-[#d9f2df] text-[#2f8f4e]" };
  if (sub?.submittedAt) {
    const telat = t.deadline && new Date(sub.submittedAt) > new Date(t.deadline);
    return telat
      ? { kode: "terkumpul", label: "Terkumpul (terlambat)", kelas: "bg-[#fde9d2] text-[#c5701b]" }
      : { kode: "terkumpul", label: "Terkumpul", kelas: "bg-[#e3e7fb] text-[#4a58d6]" };
  }
  if (t.deadline && new Date(t.deadline) < now) return { kode: "terlewat", label: "Terlewat", kelas: "bg-red-100 text-red-600" };
  return { kode: "belum", label: "Belum dikumpulkan", kelas: "bg-slate-100 text-slate-500" };
}
