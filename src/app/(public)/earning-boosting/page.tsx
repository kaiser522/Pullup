import React from "react";
import { GiChart } from "react-icons/gi";
import { HiOutlineRocketLaunch } from "react-icons/hi2";
import { TbMoneybag } from "react-icons/tb";

const EarningAndBoostingPage = () => {
  return (
    <div className="space-y-6 container-premium pt-6">
      <h1 className="title2">Earning & Boosting</h1>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TbMoneybag className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">
            Track Your Growth and Activity
          </span>
        </div>
        <p className="text-text-muted text-sm">
          {`View your total earnings, incoming payments, and rider interactions in
          one place. Your Pull-Up dashboard gives you clear visibility into your
          performance — who’s connecting, where the demand is highest, and how
          your exposure is growing week by week.`}
        </p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <HiOutlineRocketLaunch className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">Boost Your Reach</span>
        </div>
        <p className="text-text-muted text-sm">
          {`Increase your visibility in the feed and get noticed by more riders across the city.
Boosting moves your profile higher in search results, helping you stay booked and consistent — especially during high-traffic hours and major events.`}
        </p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <GiChart className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">Performance Insights</span>
        </div>
        <p className="text-text-muted text-sm">
          {`Access detailed analytics to see engagement, profile views, and returning riders.
Pull-Up gives every professional driver the tools to grow their reach and reputation like a brand.`}
        </p>
      </div>
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-xs text-gray-500">
          Pull-Up is not a payment processor and does not handle any money between riders
          and drivers. Any payments are handled directly between users using third-party
          services such as Trustap, Cash App, Zelle, or others, under those services&apos;
          own terms and policies.
        </p>
      </div>
    </div>
  );
};

export default EarningAndBoostingPage;
