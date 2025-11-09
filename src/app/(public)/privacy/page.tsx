import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
      <p className="text-sm text-gray-500 mb-8">
        Last updated: {new Date().toLocaleDateString()}
      </p>

      <section className="space-y-6 text-sm text-gray-800">
        <div>
          <h2 className="text-xl font-semibold mb-2">1. Introduction</h2>
          <p>
            This Privacy Policy explains how Pull-Up LLC, a Delaware limited
            liability company (&quot;Pull-Up,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;), collects, uses,
            and protects information about you when you use our website, web app,
            and any future mobile applications (the &quot;Service&quot;).
          </p>
          <p>
            By using the Service, you agree to the collection and use of
            information as described in this Privacy Policy.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            2. Information We Collect
          </h2>
          <h3 className="font-semibold mb-1">2.1 Information You Provide</h3>
          <ul className="list-disc list-inside ml-4">
            <li>Name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>
              For drivers: license-related details such as TLC license number,
              rideshare approval, and other documents you choose to upload.
            </li>
            <li>Profile content, descriptions, images, rates, and preferences.</li>
          </ul>

          <h3 className="font-semibold mt-3 mb-1">
            2.2 Information Collected Automatically
          </h3>
          <ul className="list-disc list-inside ml-4">
            <li>Log data (IP address, browser type, device information).</li>
            <li>Pages visited, time spent on pages, and click behavior.</li>
            <li>
              Cookies and similar technologies used for analytics and
              performance.
            </li>
          </ul>

          <h3 className="font-semibold mt-3 mb-1">
            2.3 Information from Third Parties
          </h3>
          <p>
            We may receive limited information from analytics providers (such as
            Google Analytics, Meta pixels) or advertising platforms to help us
            measure performance and improve the Service.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            3. How We Use Your Information
          </h2>
          <ul className="list-disc list-inside ml-4">
            <li>To create and manage your account.</li>
            <li>To show driver profiles and help riders discover drivers.</li>
            <li>To communicate with you about your account or the Service.</li>
            <li>To improve the design, performance, and features of the Service.</li>
            <li>
              To protect the security and integrity of the Service and our users.
            </li>
            <li>
              To comply with legal obligations or respond to lawful requests.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            4. Cookies and Analytics
          </h2>
          <p>
            We use cookies and similar technologies to remember your preferences,
            understand how you use the Service, and improve your experience.
          </p>
          <p>
            We may use third-party analytics tools (such as Google Analytics) and
            advertising pixels (such as Meta) to collect aggregated information
            about usage and performance. These third parties may set their own
            cookies and have their own privacy policies.
          </p>
          <p>
            You can learn more in our{" "}
            <Link href="/cookies" className="underline">
              Cookie Policy
            </Link>
            .
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            5. How We Share Information
          </h2>
          <p>We may share your information in the following situations:</p>
          <ul className="list-disc list-inside ml-4">
            <li>
              With service providers who help us operate the Service (e.g.,
              hosting, analytics, email providers), under agreements that limit
              their use of your data.
            </li>
            <li>
              With other users, as needed to operate the Service (for example,
              showing your driver profile and contact preferences).
            </li>
            <li>
              If required by law, regulation, or legal process, or to protect the
              rights and safety of Pull-Up or others.
            </li>
            <li>
              In connection with a merger, acquisition, or sale of all or a
              portion of our assets, subject to appropriate confidentiality
              protections.
            </li>
          </ul>
          <p>
            We do <strong>not</strong> sell your personal information to third
            parties in the way that term is commonly understood.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            6. Third-Party Services and Payments
          </h2>
          <p>
            Payments between drivers and riders are handled directly using
            third-party services such as Trustap, Cash App, Zelle, or others.
            Pull-Up does not see or handle your payment details on those
            services.
          </p>
          <p>
            Your use of any third-party service is subject to that service&apos;s own
            terms and privacy policy. We are not responsible for the privacy
            practices of third-party services.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            7. Data Retention and Security
          </h2>
          <p>
            We retain your information for as long as necessary to operate the
            Service, meet legal obligations, and resolve disputes. When
            information is no longer needed, we will delete or anonymize it
            where reasonably possible.
          </p>
          <p>
            We use reasonable technical and organizational measures to help
            protect your information. However, no method of transmission or
            storage is 100% secure, and we cannot guarantee absolute security.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            8. Your Choices and Rights
          </h2>
          <ul className="list-disc list-inside ml-4">
            <li>You can update or correct your account information at any time.</li>
            <li>You can request deletion of your account by contacting us.</li>
            <li>
              You can control cookies through your browser settings and certain
              opt-out tools provided by analytics or ad platforms.
            </li>
          </ul>
          <p>
            If you are in a jurisdiction that grants specific privacy rights
            (such as the EU/EEA or certain U.S. states), you may have additional
            rights related to access, deletion, or portability. We will honor
            these rights where required by law.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            9. Children&apos;s Privacy
          </h2>
          <p>
            The Service is not intended for use by children under 18. We do not
            knowingly collect personal information from children under 18. If we
            learn that we have collected information from a child under 18, we
            will take steps to delete it.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            10. Changes to This Privacy Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. When we do, we
            will change the &quot;Last updated&quot; date at the top of this page. If the
            changes are significant, we may also provide additional notice.
          </p>
          <p>
            By continuing to use the Service after any changes, you agree to the
            updated Privacy Policy.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">11. Contact Us</h2>
          <p>If you have questions about this Privacy Policy, you can contact us at:</p>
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

