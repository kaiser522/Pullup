import React from "react";
import { AiOutlineMessage } from "react-icons/ai";
import { BsPhoneVibrate } from "react-icons/bs";
import { FaRegClock, FaRegHandshake } from "react-icons/fa6";
import { MdOutlineMailOutline } from "react-icons/md";

const HelpPage = () => {
  return (
    <div className="space-y-6 container-premium pt-6">
      <h1 className="title2">Help Center</h1>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <FaRegHandshake className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">
            We’re Here to Support You
          </span>
        </div>
        <p className="text-text-muted text-sm">
          {`Have a question, need account help, or want to verify your profile?
          Our team responds quickly and personally — no bots, no waiting weeks
          for a reply.`}
        </p>
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <MdOutlineMailOutline className="text-text-muted w-4 h-4" />
          <span className="text-sm font-medium text-text-muted">
            Email: support@joinpullup.com
          </span>
        </div>
        <div className="flex items-center gap-2">
          <BsPhoneVibrate className="text-text-muted w-4 h-4" />
          <span className="text-sm font-medium text-text-muted">{`Text Support: +1 (555) 123-4567`}</span>
        </div>
        <div className="flex items-center gap-2">
          <FaRegClock className="text-text-muted w-4 h-4" />
          <span className="text-sm font-medium text-text-muted">
            {`Hours: Monday–Saturday, 9 AM – 8 PM EST`}
          </span>
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <AiOutlineMessage className="text-primary w-8 h-8" />
          <span className="text-lg font-semibold">Quick Answers:</span>
        </div>
        <ul className="list-disc list-inside ml-8">
          <li className="text-text-muted text-sm">
            Verifying your driver or rider profile
          </li>
          <li className="text-text-muted text-sm">
            Understanding Boost visibility
          </li>
          <li className="text-text-muted text-sm">
            Updating your payment details
          </li>
          <li className="text-text-muted text-sm">
            Messaging or connecting with riders safely
          </li>
        </ul>
      </div>
      <p className="text-text-muted text-sm">
        At Pull-Up, support is real — because your business runs on trust.
      </p>
    </div>
  );
};

export default HelpPage;
