"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import WhyJoinSection from "@/components/public/onboarding/WhyJoinSection";
import MobileInfoSection from "@/components/public/onboarding/MobileInfoSection";

const PhoneInputContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (!roleParam || !['driver', 'rider'].includes(roleParam)) {
      router.replace('/');
      return;
    }
    setRole(roleParam);
  }, [searchParams, router]);

  if (!role) {
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-premium pt-10">
      <section>
        <h1 className="title mb-4">
          Create your Pull-Up {role === 'driver' ? 'Driver' : 'Rider'} profile
        </h1>
        <p className="text-lg mb-3 font-medium">
          {(role === 'driver'
            ? ["Get seen", "Get booked", "Get tipped"]
            : ["Find drivers", "Book directly", "Save money"]
          ).map((text, index) => (
            <span key={text} className="inline-flex items-center">
              {index > 0 && <span className="mx-2 text-primary text-xl">•</span>}
              <span>{text}</span>
            </span>
          ))}
        </p>
        <p className="text-text-primary text-sm mb-7">
          {role === 'driver'
            ? "With your free profile, every rider scan helps you grow. No middleman. No hidden fees. Just direct connection to more clients."
            : "Find and book drivers directly. Scan QR codes to connect instantly. No booking fees, just direct communication."
          }
        </p>
      </section>

      <MobileInfoSection />
      <WhyJoinSection role={role} />
    </div>
  );
};

const PhoneInputPage = () => {
  return (
    <Suspense fallback={
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Loading...</p>
          </div>
        </div>
      </div>
    }>
      <PhoneInputContent />
    </Suspense>
  );
};

export default PhoneInputPage;
