"use client";

import { motion } from "framer-motion";
import { Download, Sparkles, ArrowRight, } from "lucide-react";
import { HERO_DATA, APP_CONFIG, hasApkUrl } from "@/constants/landing";
import { HeroShowcase } from "./HeroShowcase";

export function Hero() {
  return (
    <section className="relative pt-12 pb-24 md:pt-20 md:pb-32 overflow-hidden bg-background text-text transition-colors">

      {/* Background Ambient Glowing Accent - Pure Primary Color Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-212.5 h-137.5 bg-primary/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[24px_24px] opacity-20 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Centered Hero Header Block */}
        <div className="text-center max-w-4xl mx-auto space-y-6 flex flex-col items-center">

          {/* Top Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-background-element border border-border shadow-xs text-xs font-semibold text-text"
          >
            {/* <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span> */}
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>{HERO_DATA.badge}</span>
          </motion.div>

          {/* Large Centered Headline with Curved SVG Accent under "for your life." */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.15]"
          >
            {HERO_DATA.title}{" "}
            <span className="relative inline-block text-primary">
              {HERO_DATA.titleGradient}
              <svg
                className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-4 text-accent/80 pointer-events-none"
                viewBox="0 0 100 20"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M 2 14 Q 50 2 98 14"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-text-secondary max-w-2xl leading-relaxed"
          >
            {HERO_DATA.subtitle}
          </motion.p>

          {/* Centered Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-2 flex flex-wrap items-center justify-center gap-4 w-full sm:w-auto"
          >
            {hasApkUrl ? (
              <a
                href={APP_CONFIG.apkUrl}
                download
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-primary hover:bg-primary-hover text-white font-bold text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all w-full sm:w-auto"
              >
                <Download className="w-5 h-5" />
                <span>{HERO_DATA.primaryButton}</span>
                <span className="ml-1 px-2.5 py-0.5 text-xs rounded-md bg-white/20 font-mono font-medium">
                  {APP_CONFIG.version}
                </span>
              </a>
            ) : (
              <div className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary-soft text-primary font-bold text-base border border-primary/30 shadow-xs w-full sm:w-auto">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span>{HERO_DATA.comingSoonButton}</span>
              </div>
            )}

            <a
              href={HERO_DATA.secondaryHref}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-background-element border border-border hover:border-primary/40 text-text font-bold text-base shadow-xs hover:bg-background-element/80 transition-all w-full sm:w-auto group"
            >
              <span>{HERO_DATA.secondaryButton}</span>
              <ArrowRight className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>

        </div>

        {/* 5-Screen Mobile Showcase Component */}
        <HeroShowcase />

      </div>
    </section>
  );
}
