import Link from "next/link";

export default function Disclaimer() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">Disclaimer</h1>
      <p className="text-sm text-gray-500 mb-8">
        Last updated: {new Date().toLocaleDateString()}
      </p>

      <section className="space-y-6 text-sm text-gray-800">
        <div>
          <h2 className="text-xl font-semibold mb-2">1. No Transportation Service</h2>
          <p>
            Pull-Up LLC (&quot;Pull-Up,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is not a
            transportation company, taxi service, dispatch service, or rideshare
            operator. We do not provide rides, operate vehicles, or employ
            drivers.
          </p>
          <p>
            The Pull-Up platform is a marketing and discovery tool that allows
            drivers and riders to find and communicate with each other directly.
            Any ride or service that takes place is strictly between the driver
            and the rider.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">2. No Responsibility for Users</h2>
          <p>
            We do not control, supervise, or manage drivers or riders. We do not
            guarantee that any user is who they claim to be, or that any ride or
            service will be safe, lawful, or satisfactory.
          </p>
          <p>
            You are solely responsible for evaluating other users, making
            decisions about whether to ride with someone or offer a ride, and
            taking any precautions you feel are necessary.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            3. No Financial or Payment Responsibility
          </h2>
          <p>
            Pull-Up does not process, hold, or transmit any funds on behalf of
            drivers or riders. All payments are arranged directly between users
            using third-party services, such as Trustap, Cash App, Zelle, or
            other tools.
          </p>
          <p>
            Pull-Up is not responsible for any payment disputes, chargebacks,
            fraud, failed transactions, or losses related to third-party payment
            or escrow services. You use these services at your own risk and
            under their own terms and conditions.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            4. Third-Party Tools and Links
          </h2>
          <p>
            The mention of third-party tools or services (including but not
            limited to Trustap, Cash App, Zelle) on the Pull-Up platform does
            not mean we endorse or are affiliated with them.
          </p>
          <p>
            Any links provided to third-party websites or services are offered
            for convenience only. We are not responsible for the content,
            policies, or practices of third-party websites or services. You
            should review their terms and privacy policies before using them.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">5. No Professional Advice</h2>
          <p>
            Information provided on the Pull-Up platform, including any tips,
            suggestions, or content related to driving, routes, income, or legal
            matters, is for general informational purposes only.
          </p>
          <p>
            It should not be considered professional, legal, financial, or
            safety advice. You should consult appropriate professionals for
            advice specific to your situation.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            6. Use at Your Own Risk
          </h2>
          <p>
            Your use of the Pull-Up platform is at your own risk. We provide the
            Service on an &quot;as is&quot; and &quot;as available&quot; basis. To the fullest extent
            permitted by law, we disclaim all warranties and limit our liability
            as described in our{" "}
            <Link href="/terms" className="underline">
              Terms of Service
            </Link>
            .
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">7. Contact</h2>
          <p>
            If you have questions about this Disclaimer, you can contact us at:
          </p>
          <p className="mt-1">
            <strong>Pull-Up LLC</strong>
            <br />
            Email:{" "}
            <a
              href="mailto:support@joinpullup.com"
              className="underline"
            >
              support@joinpullup.com
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}

