"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e5e0] bg-[#fbfbf9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="26"
              height="26"
              rx="6"
              fill="#141413"
            />
            <path
              d="M17.5 9.5C16.4 8.55 15.05 8 13.5 8C10.19 8 7.5 10.69 7.5 14C7.5 17.31 10.19 20 13.5 20C15.05 20 16.4 19.45 17.5 18.5"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="19.5" cy="14" r="1.75" fill="#3B82F6" />
          </svg>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#141413]">
              Cynbit
            </span>
            <span className="hidden text-xs text-[#8a8882] sm:inline">
              / Project Architect
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
              pathname === "/"
                ? "bg-[#141413] text-white"
                : "text-[#575652] hover:bg-[#f4f4f0] hover:text-[#141413]"
            }`}
          >
            Scope Builder
          </Link>

          <Link
            href="/hub"
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
              pathname === "/hub"
                ? "bg-[#141413] text-white"
                : "text-[#575652] hover:bg-[#f4f4f0] hover:text-[#141413]"
            }`}
          >
            Inquiry Hub
          </Link>

          <span className="mx-1 hidden h-4 w-px bg-[#e5e5e0] sm:inline-block" />

          <a
            href="https://www.cynbit.in/"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-md border border-[#e5e5e0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#575652] hover:border-[#d4d3cc] hover:text-[#141413] transition-colors sm:inline-flex"
          >
            cynbit.in
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>
      </div>
    </header>
  );
}
