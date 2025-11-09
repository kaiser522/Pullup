import Link from "next/link";

export default function CookiePolicy() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">Cookie Policy</h1>
      <p className="text-sm text-gray-500 mb-8">
        Last updated: {new Date().toLocaleDateString()}
      </p>

      <section className="space-y-6 text-sm text-gray-800">
        <div>
          <h2 className="text-xl font-semibold mb-2">1. What Are Cookies?</h2>
          <p>
            Cookies are small text files stored on your device when you visit a
            website. They help the site recognize your device and remember
            certain information about your visit.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            2. How We Use Cookies
          </h2>
          <p>We use cookies and similar technologies to:</p>
          <ul className="list-disc list-inside ml-4">
            <li>Remember your preferences and settings.</li>
            <li>Help secure your account and our Service.</li>
            <li>Understand how you use the platform (analytics).</li>
            <li>Improve performance and user experience.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            3. Types of Cookies We Use
          </h2>
          <ul className="list-disc list-inside ml-4">
            <li>
              <strong>Strictly Necessary Cookies</strong> – required for basic
              functionality (e.g., log-in, security).
            </li>
            <li>
              <strong>Performance / Analytics Cookies</strong> – help us
              understand usage (e.g., page views, clicks) via tools like Google
              Analytics.
            </li>
            <li>
              <strong>Functional Cookies</strong> – remember your preferences,
              such as language or saved settings.
            </li>
            <li>
              <strong>Advertising / Pixel Cookies</strong> – used by platforms
              like Meta (Facebook/Instagram) or Google Ads to measure the
              effectiveness of ads and reach relevant audiences.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            4. Third-Party Cookies
          </h2>
          <p>
            Some cookies may be placed by third-party service providers, such as
            analytics or advertising partners. These third parties may collect
            information about your online activities over time and across
            different websites.
          </p>
          <p>
            We do not control these third-party cookies. You should review their
            privacy and cookie policies for more details.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            5. Your Choices
          </h2>
          <ul className="list-disc list-inside ml-4">
            <li>
              <strong>Browser Settings:</strong> Most browsers allow you to
              block or delete cookies through their settings.
            </li>
            <li>
              <strong>Cookie Banner:</strong> You can accept our cookies using
              the banner when you first visit our site. If you continue to use
              the site, we assume you consent to our use of cookies.
            </li>
            <li>
              <strong>Opt-Out Tools:</strong> Some analytics and advertising
              providers offer their own opt-out tools.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            6. More Information
          </h2>
          <p>
            For more details on how we process your information, please see our{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}

