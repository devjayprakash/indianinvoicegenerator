"use client";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="relative isolate flex min-h-[70vh] flex-col items-center justify-center text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-3xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/60 px-3 py-1 text-xs text-zinc-600 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/60">
          <Sparkles className="h-3.5 w-3.5" />
          Create GST invoices for free — no sign up
        </div>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
          indian invoice generator
        </h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Beautiful, professional invoices with live preview, themes, and
          one-click PDF export.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button asChild className="gap-2">
            <Link href="/invoice">
              <FileText className="h-5 w-5" /> Create invoice
            </Link>
          </Button>
          <Button asChild variant="secondary" className="gap-2">
            <Link href="#features">
              Learn more <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="pointer-events-none absolute inset-x-0 -z-10 top-10 h-[300px] bg-[radial-gradient(50%_50%_at_50%_0%,_rgba(99,102,241,.15),_transparent_60%)]"
      />
    </main>
  );
}
