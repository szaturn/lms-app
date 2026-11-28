import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

const NAV = [
  { href: "/siswa", label: "Beranda", desc: "Ringkasan belajar", icon: "BarChart3" },
  { href: "/siswa/materi", label: "Materi", desc: "Materi dari guru", icon: "FileText" },
  { href: "/siswa/tugas", label: "Tugas & Projek", desc: "Kumpulkan lewat upload", icon: "ClipboardList" },
  { href: "/siswa/asesmen", label: "Asesmen", desc: "Kuis & ujian online", icon: "ListChecks" },
  { href: "/siswa/nilai", label: "Nilai Saya", desc: "Nilai & umpan balik", icon: "GraduationCap" },
];

const TITLES = [
  { prefix: "/siswa", title: "Dashboard Siswa", exact: true },
  { prefix: "/siswa/materi", title: "Materi Pembelajaran" },
  { prefix: "/siswa/tugas", title: "Tugas & Projek" },
  { prefix: "/siswa/tugas/", title: "Detail Tugas" },
  { prefix: "/siswa/asesmen", title: "Asesmen Online" },
  { prefix: "/siswa/asesmen/", title: "Pengerjaan Asesmen" },
  { prefix: "/siswa/nilai", title: "Nilai Saya" },
];

export default async function SiswaLayout({ children }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "siswa") redirect("/dashboard");

  return (
    <div className="min-h-screen lg:pl-[280px]">
      <Sidebar name={session.user.name} username={session.user.username} nav={NAV} home="/siswa" roleLabel="Panel Siswa" />
      <div className="px-5 pb-12 pt-6 lg:px-9">
        <Topbar name={session.user.name} titles={TITLES} />
        <main className="mt-6">{children}</main>
      </div>
    </div>
  );
}
