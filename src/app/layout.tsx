import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Cynbit Project Architect & Inquiry Hub",
  description:
    "Interactive technical scoping, system architecture blueprint, and inquiry triage prototype for Cynbit Technologies (cynbit.in).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-blue-100 selection:text-blue-900">
        <div className="min-h-screen flex flex-col bg-[#fbfbf9] text-[#141413]">
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[#e5e5e0] bg-white py-6 text-xs text-[#575652]">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
              <p>
                Cynbit Technologies &mdash; Interactive Project Architect &amp; Technical Inquiry Hub
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://www.cynbit.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#141413] hover:text-[#1d4ed8] transition-colors"
                >
                  cynbit.in
                </a>
                <span className="text-[#d4d3cc]">|</span>
                <span>32/115 Pratap Nagar, Jaipur</span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
