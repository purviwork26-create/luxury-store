
export default function GrievanceRedressal() {
  return (
    <main className="min-h-screen bg-black text-white py-16 px-6">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-12">
          <p className="text-yellow-400 tracking-[0.3em] text-sm mb-4">
            KALINGO AROMA
          </p>

          <h1 className="text-3xl md:text-5xl font-bold mb-5">
            GRIEVANCE REDRESSAL
          </h1>

          <p className="text-zinc-400 text-sm">
            Effective Date: 21 December 2026
          </p>

          <div className="w-20 h-1 bg-yellow-400 mx-auto mt-6" />
        </div>

        {/* INTRODUCTION */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 md:p-10 mb-10">
          <p className="text-zinc-300 leading-8">
            At Kalingo Aroma, customer satisfaction is important to us.
            We are committed to addressing customer queries, complaints
            and grievances in a fair, transparent and timely manner.
            This page explains how customers can raise concerns and
            how we handle them.
          </p>
        </div>

        <div className="space-y-9 text-zinc-300 leading-8">

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              1. How to Raise a Complaint
            </h2>

            <p>
              Customers can submit their complaints or grievances by
              contacting our customer support team through the official
              email address provided below.
            </p>

            <p className="mt-3">
              Please include the following details:
            </p>

            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li>Customer name</li>
              <li>Registered email address or contact number</li>
              <li>Order ID, if applicable</li>
              <li>Description of the complaint or issue</li>
              <li>Relevant photographs or supporting documents, if applicable</li>
            </ul>
          </section>

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              2. Grievance Officer Details
            </h2>

            <p className="mb-4">
              In accordance with applicable Indian laws, customers may
              contact our designated Grievance Officer for complaints
              relating to our website, products or services.
            </p>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-3">
              <p className="text-white font-semibold">
                KALINGO AROMA
              </p>

              <p>
                Designation: Grievance Officer
              </p>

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

              <p>
                Postal Address: To be updated with the official business address.
              </p>
            </div>
          </section>

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              3. Complaint Acknowledgement
            </h2>

            <p>
              We will acknowledge customer grievances within 48 hours
              of receipt, subject to applicable legal requirements.
            </p>
          </section>

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              4. Resolution Timeline
            </h2>

            <p>
              We aim to resolve customer complaints within 30 days
              from the date of receipt, or within any shorter period
              prescribed under applicable law.
            </p>
          </section>

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              5. Types of Complaints
            </h2>

            <ul className="list-disc pl-6 space-y-2">
              <li>Order and payment-related issues</li>
              <li>Damaged, defective or incorrect products</li>
              <li>Shipping and delivery complaints</li>
              <li>Return and refund-related concerns</li>
              <li>Website access or technical issues</li>
              <li>Other customer service concerns</li>
            </ul>
          </section>

          <section className="border-b border-zinc-800 pb-7">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              6. Fair and Transparent Handling
            </h2>

            <p>
              All complaints will be reviewed fairly and objectively.
              We will make reasonable efforts to provide appropriate
              solutions in accordance with our policies and applicable
              consumer protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">
              7. Contact Us
            </h2>

            <p>
              For assistance or to raise a grievance, please contact:
            </p>

            <div className="mt-4 space-y-2">
              <p className="text-white font-semibold">
                KALINGO AROMA
              </p>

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
                Website: www.kalingoaroma.com
              </p>
            </div>
          </section>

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
