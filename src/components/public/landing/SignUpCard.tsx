import Button from "@/components/ui/global/Button";
import Image from "next/image";
import React from "react";
import { useRouter } from "next/navigation";
	
const SignUpCard = () => {
	const router = useRouter();
  return (
    <div className="absolute top-64 flex items-center justify-center pointer-events-none -translate-x-1/2 left-1/2 w-full">
      <div className="bg-gradient-to-br from-white/95 to-white/90 backdrop-blur-md rounded-2xl p-6 text-center pointer-events-auto shadow-2xl border border-white/20">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-white"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="flex items-end gap-2 justify-center mb-4">
          <h3 className="text-xl font-bold text-gray-900">Join</h3>
          <Image src="/logo.svg" alt="PullUp" width={150} height={150} />
          <h3 className="text-xl font-bold text-gray-900">Today</h3>
        </div>
        <p className="text-sm text-[#030504] mb-6 max-w-xs">
          Sign up to see more drivers and connect with the community
        </p>
        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            className="!w-full !px-6 !py-3 text-sm font-semibold"
            onClick={() => router.push("/driver/login")}
          >
            Sign Up as Driver
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SignUpCard;
