"use client";
import { useEffect, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

/** Tombol melayang untuk lompat cepat ke atas / ke bawah halaman. */
export default function ScrollButtons() {
  const [bisaKeAtas, setBisaKeAtas] = useState(false);
  const [bisaKeBawah, setBisaKeBawah] = useState(false);

  useEffect(() => {
    const cek = () => {
      const y = window.scrollY;
      const maks = document.documentElement.scrollHeight - window.innerHeight;
      setBisaKeAtas(y > 200);
      setBisaKeBawah(maks - y > 200);
    };
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    window.addEventListener("resize", cek);
    const pantau = new ResizeObserver(cek); // tinggi halaman berubah saat soal ditambah/dihapus
    pantau.observe(document.body);
    return () => {
      window.removeEventListener("scroll", cek);
      window.removeEventListener("resize", cek);
      pantau.disconnect();
    };
  }, []);

  const ke = (top) => window.scrollTo({ top, behavior: "smooth" });
  const gaya = "flex h-11 w-11 items-center justify-center rounded-full bg-night text-white shadow-lg transition hover:bg-black";

  if (!bisaKeAtas && !bisaKeBawah) return null;
  return (
    <div className="fixed bottom-6 right-6 z-40 flex gap-2">
      {bisaKeAtas && (
        <button type="button" className={gaya} onClick={() => ke(0)} aria-label="Ke atas" title="Ke atas"><ChevronUp size={22} /></button>
      )}
      {bisaKeBawah && (
        <button type="button" className={gaya} onClick={() => ke(document.documentElement.scrollHeight)} aria-label="Ke bawah" title="Ke bawah"><ChevronDown size={22} /></button>
      )}
    </div>
  );
}
