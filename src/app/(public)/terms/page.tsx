export default function TermsOfService() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">Terms of Service</h1>
      <p className="text-sm text-gray-500 mb-8">
        Last updated: {new Date().toLocaleDateString()}
      </p>

      {/* Quick Summary */}
      <section className="mb-8 bg-gray-50 border border-gray-200 rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-2">
          Quick Summary (Not a Substitute for the Full Terms)
        </h2>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>
            Pull-Up is a platform that helps riders and drivers find each other.
            It is <strong>not</strong> a transportation company or payment processor.
          </li>
          <li>
            Drivers are independent and must hold all required licenses
            (including NYC TLC where applicable).
          </li>
          <li>
            Payments are handled directly between riders and drivers using
            third-party tools (e.g., Trustap, Cash App, Zelle). Pull-Up never
            holds your money.
          </li>
          <li>
            By using Pull-Up, you agree to use the platform safely, follow these
            Terms, and respect other users.
          </li>
          <li>
            We may update these Terms from time to time. If you keep using
            Pull-Up after changes, that means you accept the new Terms.
          </li>
        </ul>
      </section>

      {/* Full Terms */}
      <section className="space-y-6 text-sm text-gray-800">
        <div>
          <h2 className="text-xl font-semibold mb-2">1. About Pull-Up</h2>
          <p>
            Pull-Up is operated by{" "}
            <strong>Pull-Up LLC, a Delaware limited liability company</strong>{" "}
            (&quot;Pull-Up,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). Pull-Up provides an online
            platform that allows professional drivers and potential riders to
            connect and communicate. We are not a transportation company, taxi
            service, or dispatch service, and we do not control or manage any
            rides, routes, or prices.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            2. Acceptance of These Terms
          </h2>
          <p>
            By accessing or using our website, web app, or any future mobile
            applications (collectively, the &quot;Service&quot;), you agree to be bound by
            these Terms of Service (&quot;Terms&quot;). If you do not agree, you may not
            use the Service.
          </p>
          <p>
            You must be at least 18 years old to use Pull-Up. By using the
            Service, you confirm that you are legally able to enter into this
            agreement.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            3. User Types and Responsibilities
          </h2>
          <h3 className="font-semibold mb-1">3.1 Drivers</h3>
          <p>
            Drivers are independent individuals or entities who use Pull-Up to
            share their availability, rates, and contact details with potential
            riders. Drivers are solely responsible for:
          </p>
          <ul className="list-disc list-inside ml-4">
            <li>
              Obtaining and maintaining all required licenses and approvals
              (including any TLC license or equivalent where required).
            </li>
            <li>Setting their own prices and terms for rides.</li>
            <li>
              Ensuring their vehicle is safe, insured, and compliant with
              applicable laws.
            </li>
            <li>
              The conduct and safety of any trip or service they provide.
            </li>
          </ul>
          <p>
            Pull-Up does not hire, employ, manage, supervise, or control drivers
            and does not guarantee the quality, safety, or legality of any
            service a driver offers.
          </p>

          <h3 className="font-semibold mt-3 mb-1">3.2 Riders</h3>
          <p>
            Riders are individuals who use Pull-Up to discover and contact
            drivers. Riders are solely responsible for:
          </p>
          <ul className="list-disc list-inside ml-4">
            <li>
              Evaluating drivers and deciding whether to ride with them.
            </li>
            <li>
              Agreeing on prices, routes, and payment methods directly with
              drivers.
            </li>
            <li>Their own safety and conduct during any ride or interaction.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            4. Pull-Up Is Not a Party to Transactions
          </h2>
          <p>
            Pull-Up is a neutral platform. We are not a party to any agreements,
            transactions, or disputes between drivers and riders. We do not:
          </p>
          <ul className="list-disc list-inside ml-4">
            <li>Set or control prices for rides.</li>
            <li>Handle, hold, or transmit payments on behalf of any user.</li>
            <li>Guarantee the performance of any ride or service.</li>
          </ul>
          <p>
            Any payments are made directly between users, often using
            third-party services such as Trustap, Cash App, Zelle, or similar
            tools. Those services are governed by their own terms and policies.
            Pull-Up is not responsible for any issues arising from those
            services.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            5. Third-Party Services (Including Trustap)
          </h2>
          <p>
            For user convenience, drivers and riders may choose to use third-
            party services such as Trustap (escrow), Cash App, Zelle, or others
            to manage payments. Pull-Up does not operate or control these
            services and is not affiliated with them.
          </p>
          <p>By using any third-party service, you understand that:</p>
          <ul className="list-disc list-inside ml-4">
            <li>That service&apos;s terms and privacy policies apply, not Pull-Up&apos;s.</li>
            <li>Pull-Up does not see or control your funds.</li>
            <li>
              Any disputes about payments must be resolved directly with the
              third-party service and/or the other user.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">6. User Accounts</h2>
          <p>
            To use certain features of the Service, you may need to create an
            account and provide accurate information, including your name,
            contact details, and, for drivers, relevant license or approval
            information (such as TLC license number where applicable).
          </p>
          <p>You are responsible for:</p>
          <ul className="list-disc list-inside ml-4">
            <li>Keeping your login credentials secure.</li>
            <li>All activity that occurs under your account.</li>
            <li>
              Promptly updating your information if it changes or is no longer
              accurate.
            </li>
          </ul>
          <p>
            We reserve the right to suspend or terminate accounts that violate
            these Terms or appear to present safety or fraud risks.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            7. Acceptable Use and User Content
          </h2>
          <p>You agree not to use the Service for any illegal or harmful activity, including:</p>
          <ul className="list-disc list-inside ml-4">
            <li>Harassment, threats, or hate speech.</li>
            <li>Posting false, misleading, or fraudulent information.</li>
            <li>Attempting to harm, exploit, or endanger others.</li>
            <li>
              Spamming, scraping, or attempting to hack or reverse engineer the
              Service.
            </li>
          </ul>
          <p>
            If you post content (such as a profile, description, image, or
            review), you grant Pull-Up a non-exclusive, worldwide, royalty-free
            license to use, display, and distribute that content in connection
            with operating and promoting the Service.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            8. No Guarantee of Availability or Results
          </h2>
          <p>
            We do not guarantee that any driver will receive a certain number of
            riders, or that any rider will find a driver. We may modify, pause,
            or discontinue some or all of the Service at any time without
            notice.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            9. Disclaimer of Warranties
          </h2>
          <p>
            The Service is provided on an &quot;as is&quot; and &quot;as available&quot; basis. To
            the fullest extent permitted by law, Pull-Up disclaims all
            warranties, express or implied, including implied warranties of
            merchantability, fitness for a particular purpose, and
            non-infringement.
          </p>
          <p>
            We do not warrant that the Service will be uninterrupted, secure, or
            error-free, or that any information obtained through the Service
            will be accurate or reliable.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            10. Limitation of Liability
          </h2>
          <p>
            To the maximum extent permitted by law, Pull-Up and its owners,
            officers, employees, and affiliates will not be liable for any
            indirect, incidental, special, consequential, or punitive damages,
            or any loss of profits or revenue, whether incurred directly or
            indirectly, or any loss of data, use, or goodwill.
          </p>
          <p>
            To the extent we are found liable, our total liability to you for
            any claim arising out of or relating to the Service is limited to
            the amount you paid us (if any) in the 3 months before the event
            giving rise to the claim, or one hundred U.S. dollars (US$100),
            whichever is greater.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">11. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Pull-Up and its affiliates
            from and against any claims, liabilities, damages, losses, and
            expenses, including reasonable attorney&apos;s fees, arising out of or in
            any way connected with your use of the Service, your violation of
            these Terms, or your interactions with other users (including any
            rides, payments, or disputes).
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            12. Changes to These Terms
          </h2>
          <p>
            We may update these Terms from time to time. When we do, we will
            change the &quot;Last updated&quot; date at the top of this page. If the
            changes are significant, we may also provide additional notice (for
            example, by email or an in-app message).
          </p>
          <p>
            By continuing to use the Service after any changes, you agree to the
            updated Terms.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">13. Governing Law</h2>
          <p>
            These Terms are governed by the laws of the State of Delaware,
            without regard to its conflict of laws principles.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">14. Contact Us</h2>
          <p>If you have any questions about these Terms, you can contact us at:</p>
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

