"use client";
import React, { Suspense } from "react";
import RiderPostForm from "@/components/public/RiderPostForm";
import { useSearchParams } from "next/navigation";

const RiderPostContent = () => {
  const searchParams = useSearchParams();
  const isEditMode = !!searchParams?.get("edit");

  return (
    <div className="container-premium pt-3">
      <div className="max-w-md mx-auto">
        <div className="card-premium">
          <section className="mb-6">
            <h1 className="title3 mb-2">
              {isEditMode ? "Edit Ride Request" : "Post a Ride Request"}
            </h1>
            <p className="text-text-primary text-sm">
              {isEditMode
                ? "Update your ride request details below."
                : `Need a ride? Enter where you're going—verified drivers nearby will contact you.`}
            </p>
          </section>
          <RiderPostForm />
        </div>
      </div>
    </div>
  );
};

const RiderPostPage = () => {
  return (
    <Suspense
      fallback={
        <div className="container-premium pt-3">
          <div className="max-w-md mx-auto">
            <div className="card-premium">
              <div className="flex items-center justify-center py-12">
                <p className="text-text-primary">Loading...</p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <RiderPostContent />
    </Suspense>
  );
};

export default RiderPostPage;

