"use client";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-gray-200 mt-16 py-6">
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <span>© {new Date().getFullYear()} Pull-Up LLC. All rights reserved.</span>
        <nav className="flex flex-wrap items-center gap-3">
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
          <Link href="/disclaimer" className="hover:underline">
            Disclaimer
          </Link>
          <Link href="/cookies" className="hover:underline">
            Cookies
          </Link>
          <Link href="/contact" className="hover:underline">
            Contact
          </Link>
          <Link href="/trustap-safety" className="hover:underline">
            Trustap Safety
          </Link>
        </nav>
      </div>
    </footer>
  );
}
