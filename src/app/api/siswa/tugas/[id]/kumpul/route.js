import Tugas from "@/models/Tugas";
import Submission from "@/models/Submission";
import { siswaRoute, json } from "@/lib/api";
import { UserError } from "@/lib/errors";
import { getKelasId } from "@/lib/siswa";
import { isUpload, simpanPdf, hapusFile, bersihkanLinks } from "@/lib/files";

// Kumpulkan / perbarui pengumpulan tugas (multipart: file?, link?, catatan?)
export const POST = siswaRoute(async (req, { params }, session) => {
  const me = session.user.id;
  const kelasId = await getKelasId(me);
  const tugas = await Tugas.findOne({ _id: params.id, kelas: kelasId || null }).select("_id").lean();
  if (!tugas) return json({ message: "Tugas tidak ditemukan" }, 404);

  const existing = await Submission.findOne({ tugas: tugas._id, siswa: me });
  if (existing?.nilai != null) throw new UserError("Tugas sudah dinilai dan tidak dapat diubah lagi", 403);

  const fd = await req.formData();
  const upload = fd.get("file");
  const link = String(fd.get("link") || "").trim();
  const catatan = String(fd.get("catatan") || "").trim().slice(0, 1000);
  if (link) bersihkanLinks([{ url: link }]); // validasi http(s)

  const adaFileLama = !!existing?.file;
  if (!isUpload(upload) && !link && !adaFileLama) throw new UserError("Unggah file PDF atau isi tautan pengumpulan");

  let fileId = existing?.file || null;
  let fileNama = existing?.fileNama || "";
  if (isUpload(upload)) {
    const baru = await simpanPdf(upload, { owner: me, kelas: [] });
    await hapusFile(existing?.file);
    fileId = baru._id;
    fileNama = baru.nama;
  }

  const data = { file: fileId, fileNama, link, catatan, submittedAt: new Date() };
  if (existing) {
    Object.assign(existing, data);
    await existing.save();
  } else {
    await Submission.create({ tugas: tugas._id, siswa: me, ...data });
  }
  return json({ message: "Tugas berhasil dikumpulkan" });
});
