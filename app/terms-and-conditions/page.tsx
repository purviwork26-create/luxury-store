
import Link from "next/link";

export default function TermsAndConditions() {
  const sections = [
    {
      title: "1. About Us",
      content: (
        <p>
          Kalingo Aroma is a fragrance brand offering premium perfumes
          inspired by the heritage, culture and natural beauty of Odisha, India.
        </p>
      ),
    },
    {
      title: "2. Products and Descriptions",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>We make reasonable efforts to display accurate product descriptions, images and pricing.</li>
          <li>Actual product appearance, packaging or colour may vary slightly from website images.</li>
          <li>Fragrance perception may vary from person to person depending on skin chemistry and personal preference.</li>
          <li>Product availability is subject to stock.</li>
        </ul>
      ),
    },
    {
      title: "3. Pricing and Payments",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>All prices are displayed in Indian Rupees (INR), unless otherwise specified.</li>
          <li>Applicable taxes and delivery charges will be displayed during checkout.</li>
          <li>Orders will be processed after successful payment confirmation or confirmation of an accepted payment method.</li>
          <li>We reserve the right to correct pricing or listing errors, subject to applicable law.</li>
        </ul>
      ),
    },
    {
      title: "4. Orders and Cancellation",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>Customers must provide accurate contact and delivery information.</li>
          <li>We reserve the right to verify or cancel an order in cases of suspected fraud, incorrect pricing or product unavailability, subject to applicable law.</li>
          <li>Customers wishing to cancel an order must contact us as soon as possible.</li>
          <li>Orders already dispatched may not be eligible for cancellation.</li>
        </ul>
      ),
    },
    {
      title: "5. Shipping and Delivery",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>Orders will be shipped to the delivery address provided at checkout.</li>
          <li>Delivery timelines are estimates and may vary depending on the destination, courier service and unforeseen circumstances.</li>
          <li>Customers are requested to provide accurate shipping details.</li>
          <li>Kalingo Aroma is not responsible for delays caused by circumstances beyond our reasonable control.</li>
        </ul>
      ),
    },
    {
      title: "6. Perfume Usage and Safety",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>Perfumes are intended for external use only.</li>
          <li>Avoid direct contact with eyes and broken or irritated skin.</li>
          <li>Keep away from heat, flames and direct sunlight.</li>
          <li>Keep out of reach of children.</li>
          <li>Discontinue use if irritation occurs.</li>
          <li>Customers should check the product label and ingredients before use.</li>
        </ul>
      ),
    },
    {
      title: "7. Intellectual Property",
      content: (
        <>
          <p>
            All website content, brand names, logos, product designs, images,
            descriptions and other creative materials belong to Kalingo Aroma
            or their respective rights holders.
          </p>
          <p className="mt-3">
            Unauthorised copying, reproduction, distribution or commercial
            use is prohibited.
          </p>
        </>
      ),
    },
    {
      title: "8. Limitation of Liability",
      content: (
        <p>
          To the extent permitted by applicable law, Kalingo Aroma shall not
          be liable for indirect or consequential losses arising from the use
          of our website or products. Nothing in these Terms excludes any
          consumer rights or liability that cannot legally be excluded.
        </p>
      ),
    },
    {
      title: "9. Privacy",
      content: (
        <p>
          Customer information will be handled in accordance with our{" "}
          <Link
            href="/privacy-policy"
            className="text-yellow-400 hover:underline"
          >
            Privacy Policy
          </Link>.
        </p>
      ),
    },
    {
      title: "10. Changes to Terms",
      content: (
        <p>
          Kalingo Aroma reserves the right to modify these Terms and
          Conditions when necessary. Updated terms will be published
          on our website.
        </p>
      ),
    },
    {
      title: "11. Governing Law and Jurisdiction",
      content: (
        <p>
          These Terms and Conditions shall be governed by the laws of India.
          Any disputes shall be subject to the jurisdiction of competent
          courts in the appropriate jurisdiction, subject to applicable
          consumer protection laws.
        </p>
      ),
    },
    {
      title: "12. Contact Information",
      content: (
        <>
          <p>For assistance, complaints or queries:</p>
          <div className="mt-4 space-y-2">
            <p className="text-white font-semibold">KALINGO AROMA</p>
            <p>
              Email:{" "}
              <a
                href="mailto:info@kalingoaroma.com"
                className="text-yellow-400 hover:underline"
              >
                info@kalingoaroma.com
              </a>
            </p>
            <p>
              Website:{" "}
              <a
                href="https://www.kalingoaroma.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-yellow-400 hover:underline"
              >
                www.kalingoaroma.com
              </a>
            </p>
          </div>
        </>
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-black text-white py-16 px-6">
      <div className="max-w-4xl mx-auto">

        <div className="text-center mb-12">
          <p className="text-yellow-400 tracking-[0.3em] text-sm mb-4">
            KALINGO AROMA
          </p>

          <h1 className="text-3xl md:text-5xl font-bold mb-5">
            TERMS AND CONDITIONS
          </h1>

          <p className="text-zinc-400 text-sm">
            Effective Date: 21 December 2026
          </p>

          <div className="w-20 h-1 bg-yellow-400 mx-auto mt-6" />
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 md:p-10 mb-10">
          <p className="text-zinc-300 leading-8">
            Welcome to Kalingo Aroma. By accessing our website or
            purchasing our products, you agree to the following Terms
            and Conditions. Please read them carefully before placing
            an order.
          </p>
        </div>

        <div className="space-y-9">
          {sections.map((section, index) => (
            <section
              key={index}
              className="border-b border-zinc-800 pb-7"
            >
              <h2 className="text-lg md:text-xl font-semibold text-yellow-400 mb-4">
                {section.title}
              </h2>

              <div className="text-zinc-300 leading-8 text-sm md:text-base">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-yellow-400 font-semibold tracking-wider">
            Crafted in Odisha for the World.
          </p>
        </div>

      </div>
    </main>
  );
}
