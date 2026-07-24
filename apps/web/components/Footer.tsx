"use client";

import Link from "next/link";
import { FOOTER_DATA } from "@/constants/landing";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background text-text transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">

          {/* Brand Info */}
          <div className="flex flex-col items-center md:items-start space-y-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="h-6 w-6 rounded-md">
                <Image
                  src={"/favicon.ico"}
                  height={28}
                  width={28}
                  alt={FOOTER_DATA.brandName}
                  className="h-full w-full object-cover rounded-md"
                />
              </span>
              <span className="font-bold text-xl tracking-tight text-text">
                {FOOTER_DATA.brandName}
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-text-secondary">
              {FOOTER_DATA.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-text-secondary">
            {FOOTER_DATA.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 pt-8 border-t border-border/50 text-center text-xs text-text-secondary">
          <p>{FOOTER_DATA.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
