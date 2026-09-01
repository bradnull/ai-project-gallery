import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";

export const metadata: Metadata = {
  title: "Gallery admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-800">
        AI Project Gallery
      </p>
      <div className="mt-8">
        <AdminApp />
      </div>
      <p className="mt-10 text-center text-sm text-slate-500">
        <a href="/" className="text-teal-800 hover:underline">
          Back to gallery
        </a>
      </p>
    </div>
  );
}
