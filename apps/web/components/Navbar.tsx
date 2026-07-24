"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Sparkles, Menu, X } from "lucide-react";
import { APP_CONFIG, hasApkUrl, NAV_LINKS } from "@/constants/landing";
import { ThemeSwitcher } from "./ThemeSwitcher";
import Image from "next/image";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          {/* <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform duration-200">
            <CalendarCheck className="w-5 h-5" />
          </div> */}
          <span className="h-9 w-9 rounded-lg">
            <Image
              src={"/favicon.ico"}
              height={32}
              width={32}
              alt={APP_CONFIG.name}
              className="h-full w-full object-cover rounded-lg"
            />
          </span>
          <span className="font-bold text-2xl tracking-tight text-text">
            {APP_CONFIG.name}
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right CTA & Theme Switcher */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeSwitcher />

          {hasApkUrl ? (
            <a
              href={APP_CONFIG.apkUrl}
              download
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-white font-medium text-sm shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4" />
              <span>{APP_CONFIG.downloadText}</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary-soft text-primary font-semibold text-xs border border-primary/20">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>{APP_CONFIG.comingSoonText}</span>
            </span>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          <ThemeSwitcher />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-text-secondary hover:text-text hover:bg-background-selected transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background-element px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-text-secondary hover:text-primary py-1 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-border">
            {hasApkUrl ? (
              <a
                href={APP_CONFIG.apkUrl}
                download
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-medium text-sm shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>{APP_CONFIG.downloadText}</span>
              </a>
            ) : (
              <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-soft text-primary font-semibold text-sm border border-primary/20">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>{APP_CONFIG.comingSoonText}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
