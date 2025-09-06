import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="mb-6">
      <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
        <Link href="/" className="flex items-center gap-3">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-md"
            aria-hidden
          >
            <svg
              viewBox="0 0 48 48"
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8"
            >
              <defs>
                <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <rect x="4" y="4" width="40" height="40" rx="10" fill="url(#g)" />
              <text
                x="50%"
                y="54%"
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="22"
                fontWeight="700"
                fill="#ffffff"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
                }}
              >
                ₹
              </text>
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            indian invoice generator
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Button asChild size="sm" variant="secondary">
            <Link href="/">Home</Link>
          </Button>
          <Button asChild size="sm" className="gap-2">
            <Link href="/invoice">Create invoice</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
