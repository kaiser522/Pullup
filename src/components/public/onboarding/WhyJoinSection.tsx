import { FaCarSide, FaMoneyCheckDollar } from "react-icons/fa6";
import JoinPoint from "./JoinPoint";
import Image from "next/image";
import { AiFillMessage } from "react-icons/ai";

export default function WhyJoinSection({ role }: { role: string }) {
  return (
    <section className="mb-8">
      <h2 className="title2 mb-6" style={{ fontWeight: 600 }}>
        Why Join Pull-Up?
      </h2>
      {role === "driver" ? (
        <div className="flex flex-col gap-6">
          <JoinPoint
            title="More Riders, More Regulars"
            description="Show up where riders search - and get booked again and again."
            Icon={
              <Image
                src="/icons/StarPeople.svg"
                alt="user"
                width={32}
                height={32}
              />
            }
            size="xl"
          />
          <JoinPoint
            title="Keep 100% + Earn Tips"
            description="CashApp/Venmo/Zelle your money, no cut taken"
            Icon={
              <Image
                src="/icons/cashIcon.svg"
                alt="user"
                width={32}
                height={32}
              />
            }
            size="xl"
          />
          <JoinPoint
            title="Citywide Visibility"
            description="One QR code = endless scans across NYC"
            Icon={
              <Image
                src="/icons/BuildingIcon.svg"
                alt="user"
                width={32}
                height={32}
              />
            }
            size="xl"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <JoinPoint
            title="See Real Drivers Nearby"
            description="Browse real, independent drivers verified in your area. Compare rates, vehicle types, and choose who to Pull-Up with — no guessing."
            Icon={
              <FaCarSide className="text-primary w-full h-full" />
            }
            size="xl"
          />
          <JoinPoint
            title="Book Directly, No Middleman"
            description="Message or call drivers directly. No hidden fees, no surge pricing, and no app commissions — just transparent, direct deals."
            Icon={
              <AiFillMessage className="text-primary w-full h-full" />
            }
            size="xl"
          />
          <JoinPoint
            title="Save Money Instantly"
            description="Skip app markups. Pay through Cash app, Zelle, or Venmo — 100% of your fare goes straight to your driver."
            Icon={
              <FaMoneyCheckDollar className="text-primary w-full h-full" />
            }
            size="xl"
          />
        </div>
      )}
    </section>
  );
}
