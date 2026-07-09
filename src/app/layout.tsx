import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const siteId = process.env.NEXT_PUBLIC_SITE_ID;
  if (!siteId) return { title: "Blog Template" };
  
  const { data: site } = await supabase.from("sites").select("site_name").eq("id", siteId).single();
  return { title: site?.site_name || "Blog Template" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const siteId = process.env.NEXT_PUBLIC_SITE_ID;
  let siteName = "Blog";
  let themeColor = "#8b5cf6"; // Default purple
  
  if (siteId) {
    const { data: site } = await supabase.from("sites").select("site_name, theme_color").eq("id", siteId).single();
    if (site) {
      siteName = site.site_name;
      if (site.theme_color) themeColor = site.theme_color;
    }
  }

  return (
    <html lang="ja">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`} style={{ '--accent': themeColor } as React.CSSProperties}>
        
        {/* Dynamic Header */}
        <header className="sticky top-0 z-50 glass-panel border-b border-white/10">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold flex items-center gap-2">
              <div className="w-6 h-6 rounded-md" style={{ background: themeColor }}></div>
              <span className="text-white">{siteName}</span>
            </Link>
          </div>
        </header>

        <main className="flex-grow">
          {children}
        </main>

        <footer className="py-8 text-center text-slate-500 text-sm border-t border-white/5 mt-12">
          &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
