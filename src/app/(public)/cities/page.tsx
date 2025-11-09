import React from "react";
import { BsPinMap } from "react-icons/bs";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { SlMap } from "react-icons/sl";

const CityPage = () => {
  return (
    <div className="space-y-6 container-premium pt-6">
      <h1 className="title2">Cities</h1>
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <HiOutlineBuildingOffice2 className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">
            Pull-Up Is Active Across New York City
          </span>
        </div>
        <p className="text-text-muted text-sm">
          {`We’re built around real, local movement — connecting independent drivers with riders across every borough. Whether it’s airport runs, city drives, or neighborhood pickups, you’ll find Pull-Up drivers everywhere the city moves.`}
        </p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <SlMap className="text-primary w-7 h-7" />
          <span className="text-lg font-semibold">Active Coverage:</span>
        </div>
        <ul className="list-disc list-inside ml-12">
          <li className="text-text-muted text-sm">Queens</li>
          <li className="text-text-muted text-sm">Brooklyn</li>
          <li className="text-text-muted text-sm">Manhattan</li>
          <li className="text-text-muted text-sm">The Bronx</li>
          <li className="text-text-muted text-sm">Staten Island</li>
        </ul>
      </div>
      <div className="flex items-center gap-4">
        <BsPinMap className="text-primary min-w-8 h-8" />
        <span className="text-text-primary text-sm">
          {`Our community continues to grow — with new cities preparing to launch under the same NYC-tested system.`}
        </span>
      </div>
    </div>
  );
};

export default CityPage;
