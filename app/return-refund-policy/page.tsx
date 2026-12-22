
import Link from "next/link";

export default function ReturnRefundPolicy() {
  const sections = [
    {
      title: "1. General Return Policy",
      content: (
        <>
          <p>
            Due to the personal-care nature of perfume products, we generally
            do not accept returns or exchanges in the following situations:
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>Change of mind after purchasing.</li>
            <li>Dislike of the fragrance or its intensity.</li>
            <li>Personal fragrance preferences.</li>
            <li>Incorrect product selection by the customer.</li>
            <li>Products that have been opened, used or tampered with, except
              where the product is defective or otherwise eligible for a remedy
              under applicable law.</li>
          </ul>
          <p className="mt-4">
            For hygiene and product-safety reasons, opened or used perfumes
            are not eligible for return merely because of a change in preference.
          </p>
        </>
      ),
    },
    {
      title: "2. Eligible Return and Refund Cases",
      content: (
        <>
          <p>Customers may request a return, replacement or refund in the following situations:</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>The product received is damaged during transportation.</li>
            <li>The wrong product has been delivered.</li>
            <li>The product is defective or leaking.</li>
            <li>The product received is materially different from the product ordered.</li>
            <li>The product is missing from the package.</li>
            <li>Other circumstances where a return, replacement or refund is required under applicable law.</li>
          </ul>
        </>
      ),
    },
    {
      title: "3. Reporting Damaged or Incorrect Products",
      content: (
        <>
          <p>Customers should contact us within 48 hours of receiving the order and provide:</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>Order ID or order confirmation.</li>
            <li>Clear photographs of the product and packaging.</li>
            <li>An unboxing video, if available.</li>
            <li>A brief description of the issue.</li>
          </ul>
          <p className="mt-4">Please retain the original packaging until the complaint is resolved.</p>
          <p className="mt-4">
            The 48-hour reporting request helps us investigate the issue and
            does not limit any rights available to customers under applicable law.
          </p>
        </>
      ),
    },
    {
      title: "4. Refund Process",
      content: (
        <>
          <p>
            Once the complaint is received, our team will review the details
            and may request additional information or arrange product inspection.
          </p>
          <p className="mt-4">If the refund is approved:</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>The refund will generally be initiated to the original payment method.</li>
            <li>Processing will normally begin within 5–7 business days after approval.</li>
            <li>The actual credit time may depend on the bank or payment gateway.</li>
            <li>Any legally required refund will be processed within the applicable timeframe.</li>
          </ul>
        </>
      ),
    },
    {
      title: "5. Replacement Policy",
      content: (
        <p>
          Where an incorrect, damaged or defective product is verified,
          Kalingo Aroma may arrange a replacement at no additional cost
          to the customer, subject to product availability.
          If a suitable replacement is unavailable, an appropriate refund will be provided.
        </p>
      ),
    },
    {
      title: "6. Order Cancellation",
      content: (
        <ul className="list-disc pl-6 space-y-2">
          <li>Customers may request cancellation before the order is dispatched.</li>
          <li>Cancellation requests should be sent to our customer support email as early as possible.</li>
          <li>Once an order has been dispatched, cancellation may not be possible.</li>
          <li>Approved cancellations will be refunded through the original payment method.</li>
          <li>Any cancellation charges, if applicable, will be subject to applicable consumer protection laws.</li>
        </ul>
      ),
    },
    {
      title: "7. Shipping Charges",
      content: (
        <>
          <p>
            Where a return or replacement is accepted because of an incorrect,
            damaged or defective product attributable to Kalingo Aroma,
            the customer will not be charged return shipping costs.
          </p>
          <p className="mt-4">
            For any other return request, applicable arrangements will be
            communicated to the customer, subject to applicable law.
          </p>
        </>
      ),
    },
    {
      title: "8. Non-Refundable Situations",
      content: (
        <>
          <p>Refunds will generally not be provided for:</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>Used or opened perfumes returned solely due to personal fragrance preference.</li>
            <li>Damage caused by improper handling or storage after delivery.</li>
            <li>Normal variations in how a fragrance smells on different individuals.</li>
            <li>Orders with incorrect delivery details supplied by the customer, where the order has already been dispatched and delivery has been attempted.</li>
          </ul>
          <p className="mt-4">
            These exclusions do not apply where a refund or other remedy is required by law.
          </p>
        </>
      ),
    },
    {
      title: "9. Contact Us",
      content: (
        <>
          <p>For refund, return, replacement or cancellation requests, contact:</p>
          <div className="mt-4 space-y-2">
            <p className="text-white font-semibold">KALINGO AROMA</p>
            <p>
              Email:{" "}
              <a href="mailto:info@kalingoaroma.com" className="text-yellow-400 hover:underline">
                info@kalingoaroma.com
              </a>
            </p>
            <p>
              Website:{" "}
              <a href="https://www.kalingoaroma.com" target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:underline">
                www.kalingoaroma.com
              </a>
            </p>
          </div>
          <p className="mt-4">Please mention your order ID in all communications.</p>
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
            REFUND, RETURN AND CANCELLATION POLICY
          </h1>

          <p className="text-zinc-400 text-sm">
            Effective Date: 21 December 2026
          </p>

          <div className="w-20 h-1 bg-yellow-400 mx-auto mt-6" />
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 md:p-10 mb-10">
          <p className="text-zinc-300 leading-8">
            At Kalingo Aroma, customer satisfaction and product quality are
            our priorities. We carefully inspect and pack our fragrances
            before dispatch. Please read our Refund, Return and Cancellation
            Policy before placing an order.
          </p>
        </div>

        <div className="space-y-9">
          {sections.map((section, index) => (
            <section key={index} className="border-b border-zinc-800 pb-7">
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
          <p className="text-zinc-300 mb-3">
            Thank you for choosing Kalingo Aroma.
          </p>
          <p className="text-yellow-400 font-semibold tracking-wider">
            Wear the Essence of Odisha.
          </p>
        </div>

      </div>
    </main>
  );
}
