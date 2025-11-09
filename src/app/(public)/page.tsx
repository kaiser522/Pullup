import React from "react";
import WaitListCard from "@/components/public/landing/WaitListCard";
import MainContent from "@/components/public/landing/MainContent";

const HomePage = () => {
  return (
    <div className="space-y-6">
      <div className="container-premium pt-3">
        <WaitListCard />
      </div>
      <MainContent />
    </div>
  );
};

export default HomePage;
