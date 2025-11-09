"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem("pullup_cookie_accept");
    if (!accepted) setVisible(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem("pullup_cookie_accept", "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 bg-black text-white text-xs md:text-sm py-3 px-4 flex flex-col md:flex-row items-center justify-between gap-2 z-50">
      <span>
        We use cookies and analytics to improve your experience on Pull-Up. By
        continuing to use this site, you agree to our{" "}
        <Link href="/cookies" className="underline">
          Cookie Policy
        </Link>
        .
      </span>
      <button
        className="bg-white text-black text-xs md:text-sm px-4 py-1 rounded-md hover:bg-gray-100 transition-colors"
        onClick={handleAccept}
      >
        Accept
      </button>
    </div>
  );
}

