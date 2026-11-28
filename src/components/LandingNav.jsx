"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function LandingNav({ nama, sudahLogin, links }) {
  const [buka, setBuka] = useState(false);
  const cta = sudahLogin ? { href: "/dashboard", label: "Buka Dashboard" } : { href: "/login", label: "Masuk" };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <a href="#atas" className="flex items-center gap-3">
          <img src="/logo.png" alt={`Logo ${nama}`} className="h-10 w-auto" />
          <span className="font-bold leading-tight">{nama}</span>
        </a>
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-slate-600 transition hover:text-brand">{l.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href={cta.href} className="btn btn-dark !px-5 !py-2">{cta.label}</Link>
          <button className="rounded-lg p-2 text-slate-600 md:hidden" onClick={() => setBuka(!buka)} aria-label="Menu">
            {buka ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {buka && (
        <nav className="flex flex-col gap-1 border-t border-slate-100 bg-white px-5 py-3 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setBuka(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">{l.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
