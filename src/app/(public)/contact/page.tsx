"use client";
import { useState } from "react";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect to email service or backend later
    console.log("Form submitted:", formData);
    alert("Thank you for your message! We'll get back to you soon.");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-4">Contact</h1>
      <p className="text-sm text-gray-500 mb-8">
        If you have questions about Pull-Up, your account, or our legal
        policies, you can reach us using the details below.
      </p>

      <section className="space-y-4 text-sm text-gray-800">
        <div>
          <h2 className="text-xl font-semibold mb-2">Support & General Inquiries</h2>
          <p>
            Email:{" "}
            <a
              href="mailto:support@joinpullup.com"
              className="underline"
            >
              support@joinpullup.com
            </a>
          </p>
        </div>

        {/* Optional basic contact form */}
        <div className="mt-6 border border-gray-200 rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-3">Send us a message</h3>
          <p className="text-xs text-gray-500 mb-4">
            (Optional form – can be connected to an email service or backend later)
          </p>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium mb-1">Name</label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Message</label>
              <textarea
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </div>
            <button
              type="submit"
              className="bg-purple-600 text-white text-sm px-4 py-2 rounded-md hover:bg-purple-700 transition-colors"
            >
              Submit
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

