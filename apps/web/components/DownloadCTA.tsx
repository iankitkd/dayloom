"use client";

import { Download, Sparkles, ShieldCheck, Smartphone, CheckCircle } from "lucide-react";
import { APP_CONFIG } from "@/constants/landing";

export function DownloadCTA() {
  const hasApkUrl = Boolean(APP_CONFIG.apkUrl && APP_CONFIG.apkUrl.trim().length > 0);

  return (
    <section className="py-24 bg-background-element border-t border-border relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Banner Card */}
        <div className="relative rounded-3xl p-8 sm:p-14 bg-linear-to-br from-primary-soft/60 via-background to-ai/10 border border-border shadow-xl text-center space-y-8 overflow-hidden">

          {/* Ambient Glow */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-accent/15 rounded-full blur-3xl pointer-events-none" />

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-background-element border border-border shadow-xs text-xs font-semibold text-text">
            <Sparkles className="w-4 h-4 text-ai animate-pulse" />
            <span>Ready for an intelligent workspace?</span>
          </div>

          {/* Title & Subtitle */}
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-text tracking-tight">
              Start building your day with <span className="text-primary">Dayloom</span>.
            </h2>
            <p className="text-base sm:text-lg text-text-secondary">
              Download the native Android APK today and connect your Notes, Tasks, Calendar, and AI into one flow.
            </p>
          </div>

          {/* APK Download Button or Coming Soon */}
          <div className="flex flex-col items-center justify-center gap-4 pt-2">
            {hasApkUrl ? (
              <>
                <a
                  href={APP_CONFIG.apkUrl}
                  download
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-primary hover:bg-primary-hover text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all w-full sm:w-auto"
                >
                  <Download className="w-6 h-6" />
                  <span>{APP_CONFIG.downloadText}</span>
                  <span className="px-2.5 py-0.5 text-xs rounded-md bg-white/20 font-mono">
                    {APP_CONFIG.version}
                  </span>
                </a>

                {/* APK Metadata Bar */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-text-secondary pt-2">
                  <span className="flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-primary" />
                    {APP_CONFIG.platform}
                  </span>
                  <span>•</span>
                  <span>Size: {APP_CONFIG.fileSize}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    Verified Release APK
                  </span>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary-soft text-primary font-bold text-lg border border-primary/30 shadow-xs">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                  <span>{APP_CONFIG.comingSoonText}</span>
                </div>
                <p className="text-xs text-text-secondary max-w-sm mx-auto">
                  We are finalizing the release build. Stay tuned for the upcoming Android release!
                </p>
              </div>
            )}
          </div>

          {/* User Benefits Bullets */}
          <div className="pt-6 border-t border-border/50 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-medium text-text">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>AI Workspace Copilot</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>Instant Semantic Search</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>Google Calendar Sync</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
