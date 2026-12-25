import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="lab-card w-full p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5442]/15 text-[#FF5442]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Experiment Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          This lab coordinate doesn&apos;t exist in CogitoiQ Lab yet. Head back
          to explore active simulations, riddles, and data studies.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF5442] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff6656]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Lab Sandbox
        </Link>
      </div>
    </div>
  );
}
