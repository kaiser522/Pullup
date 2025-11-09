export default function TrustapSafety() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">
        🔒 How to Use Trustap Safely with Pull-Up
      </h1>
      <p className="text-sm text-gray-700 mb-8">
        Trustap is an optional third-party escrow tool that lets drivers and
        riders handle payments safely between each other. Pull-Up does not
        process or manage funds — all payments made via Trustap are handled
        entirely on their platform.
      </p>

      <div className="space-y-10 text-sm text-gray-800">
        <section className="border-l-4 border-purple-600 pl-4">
          <h2 className="text-xl font-semibold mb-3">👨‍✈️ For Drivers</h2>
          <ol className="list-decimal list-inside space-y-2">
            <li>
              Go to{" "}
              <a
                href="https://www.trustap.com/individual-transactions/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-purple-600"
              >
                Trustap.com
              </a>{" "}
              and create a <strong>personal account</strong>.
            </li>
            <li>
              When you and a rider agree on a price, log into Trustap and click{" "}
              <em>&quot;Create a New Transaction.&quot;</em>
            </li>
            <li>
              Choose <em>&quot;In-Person Exchange&quot;</em> and enter the rider&apos;s email
              or phone number.
            </li>
            <li>
              Trustap will invite the rider to pay into escrow. Once it shows{" "}
              <strong>funds held</strong>, you can start the trip.
            </li>
            <li>
              After completing the ride, mark it as <em>Delivered</em> in
              Trustap. Funds will be released according to Trustap&apos;s rules.
            </li>
          </ol>
          <a
            href="https://www.trustap.com/individual-transactions/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 bg-purple-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-purple-700 transition-colors"
          >
            Create / Manage My Trustap Account →
          </a>
        </section>

        <section className="border-l-4 border-green-600 pl-4">
          <h2 className="text-xl font-semibold mb-3">🚗 For Riders</h2>
          <ol className="list-decimal list-inside space-y-2">
            <li>Ask your driver if they use Trustap for secure payment.</li>
            <li>
              The driver will send you a Trustap link or create a transaction
              with your contact information.
            </li>
            <li>
              Follow the link to pay the agreed amount into Trustap escrow.
            </li>
            <li>
              After your trip is completed, confirm delivery in Trustap to
              release payment to the driver.
            </li>
          </ol>
          <a
            href="https://www.trustap.com/individual-transactions/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-green-700 transition-colors"
          >
            Learn About Trustap →
          </a>
        </section>
      </div>

      <div className="mt-10 text-xs text-gray-500 border-t pt-6">
        <p>
          Pull-Up is not a payment processor and is not affiliated with Trustap.
          Any transactions made via Trustap are governed solely by Trustap&apos;s
          Terms of Service and Privacy Policy. Both drivers and riders are
          responsible for managing their own transactions and confirming
          completion before releasing funds.
        </p>
        <p className="mt-2">
          For more information on how we handle your data, see our{" "}
          <a href="/privacy" className="underline">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="/disclaimer" className="underline">
            Disclaimer
          </a>
          .
        </p>
      </div>
    </main>
  );
}

