import { connectDB } from "@/lib/mongodb";
import { ringkasanGuru } from "@/lib/pimpinan";
import PimpinanGuruTable from "@/components/PimpinanGuruTable";

export const dynamic = "force-dynamic";

export default async function Page() {
  await connectDB();
  return <PimpinanGuruTable rows={await ringkasanGuru()} />;
}
