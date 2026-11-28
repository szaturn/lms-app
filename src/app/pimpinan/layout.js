import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

const NAV = [
  { href: "/pimpinan", label: "Beranda", desc: "Ringkasan aktivitas guru", icon: "BarChart3" },
  { href: "/pimpinan/guru", label: "Guru", desc: "Aktivitas per guru", icon: "Users" },
  { href: "/pimpinan/aktivitas", label: "Tugas, Ujian & Materi", desc: "Siapa memberi apa", icon: "ClipboardList" },
  { href: "/pimpinan/nilai", label: "Unduh Nilai", desc: "Per mapel & guru", icon: "GraduationCap" },
];

const TITLES = [
  { prefix: "/pimpinan", title: "Dashboard", exact: true },
  { prefix: "/pimpinan/guru", title: "Aktivitas Guru" },
  { prefix: "/pimpinan/guru/", title: "Detail Aktivitas Guru" },
  { prefix: "/pimpinan/aktivitas", title: "Tugas, Ujian & Materi" },
  { prefix: "/pimpinan/nilai", title: "Unduh Nilai" },
];

export default async function PimpinanLayout({ children }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const role = session.user.role;
  if (!["kurikulum", "kepsek"].includes(role)) redirect("/dashboard");

  return (
    <div className="min-h-screen lg:pl-[280px]">
      <Sidebar
        name={session.user.name}
        username={session.user.username}
        nav={NAV}
        home="/pimpinan"
        roleLabel={role === "kepsek" ? "Panel Kepala Sekolah" : "Panel Kurikulum"}
      />
      <div className="px-5 pb-12 pt-6 lg:px-9">
        <Topbar name={session.user.name} titles={TITLES} />
        <main className="mt-6">{children}</main>
      </div>
    </div>
  );
}
