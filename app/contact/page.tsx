export default function ContactPage() {
  return (
    <main className="min-h-screen bg-black text-white">

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,179,8,0.12),transparent_45%)]" />

        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32 text-center">
          <p className="text-yellow-400 uppercase tracking-[0.4em] text-xs md:text-sm mb-5">
            Get In Touch
          </p>

          <h1 className="text-5xl md:text-7xl font-serif font-semibold">
            Contact Us
          </h1>

          <div className="w-16 h-px bg-yellow-400 mx-auto my-7" />

          <h2 className="text-2xl md:text-3xl font-serif italic text-zinc-200">
            We’d Love to Hear From You
          </h2>

          <p className="max-w-2xl mx-auto mt-6 text-zinc-500 leading-7">
            Have a question about our fragrances, your order, or Kalingo
            Aroma? We’re here to help.
          </p>
        </div>
      </section>


      {/* CONTACT CONTENT */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28">

        <div className="grid lg:grid-cols-2 gap-8">

          {/* CONTACT DETAILS */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 md:p-10">

            <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
              Reach Us
            </p>

            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-10">
              Let’s connect.
            </h2>


            {/* PHONE */}
            <a
              href="tel:+918327794497"
              className="group flex items-start gap-5 py-6 border-b border-zinc-800"
            >
              <div className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center text-xl group-hover:border-yellow-400 transition">
                📞
              </div>

              <div>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">
                  Call / WhatsApp
                </p>

                <p className="text-lg font-medium group-hover:text-yellow-400 transition">
                  +91 8327794497
                </p>
              </div>
            </a>


            {/* EMAIL */}
            <a
              href="mailto:kalingoaroma@gmail.com"
              className="group flex items-start gap-5 py-6 border-b border-zinc-800"
            >
              <div className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center text-xl group-hover:border-yellow-400 transition">
                ✉️
              </div>

              <div>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">
                  Email
                </p>

                <p className="text-lg font-medium break-all group-hover:text-yellow-400 transition">
                  kalingoaroma@gmail.com
                </p>
              </div>
            </a>


            {/* LOCATION */}
            <div className="flex items-start gap-5 py-6">
              <div className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center text-xl">
                📍
              </div>

              <div>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">
                  Based in
                </p>

                <p className="text-lg font-medium">
                  Bhubaneswar, Odisha, India
                </p>
              </div>
            </div>

          </div>


          {/* SOCIAL MEDIA */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 md:p-10">

            <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
              Follow Kalingo Aroma
            </p>

            <h2 className="text-3xl md:text-4xl font-serif font-semibold">
              Stay connected.
            </h2>

            <p className="text-zinc-500 leading-7 mt-5 mb-8">
              Follow us on social media for new fragrances, stories,
              launches and updates from Kalingo Aroma.
            </p>


            {/* INSTAGRAM */}
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between border border-zinc-800 rounded-2xl p-5 mb-4 hover:border-yellow-400/50 hover:bg-zinc-900 transition"
            >
              <div className="flex items-center gap-4">

                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xl group-hover:border-yellow-400 transition">
                  ◎
                </div>

                <div>
                  <p className="font-semibold">
                    Instagram
                  </p>

                  <p className="text-zinc-500 text-sm">
                    Follow our fragrance journey
                  </p>
                </div>

              </div>

              <span className="text-zinc-500 group-hover:text-yellow-400 text-xl">
                ↗
              </span>
            </a>


            {/* FACEBOOK */}
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between border border-zinc-800 rounded-2xl p-5 mb-4 hover:border-yellow-400/50 hover:bg-zinc-900 transition"
            >
              <div className="flex items-center gap-4">

                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xl font-bold group-hover:border-yellow-400 transition">
                  f
                </div>

                <div>
                  <p className="font-semibold">
                    Facebook
                  </p>

                  <p className="text-zinc-500 text-sm">
                    Join our community
                  </p>
                </div>

              </div>

              <span className="text-zinc-500 group-hover:text-yellow-400 text-xl">
                ↗
              </span>
            </a>


            {/* LINKEDIN */}
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between border border-zinc-800 rounded-2xl p-5 hover:border-yellow-400/50 hover:bg-zinc-900 transition"
            >
              <div className="flex items-center gap-4">

                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xl font-bold group-hover:border-yellow-400 transition">
                  in
                </div>

                <div>
                  <p className="font-semibold">
                    LinkedIn
                  </p>

                  <p className="text-zinc-500 text-sm">
                    Connect with our brand
                  </p>
                </div>

              </div>

              <span className="text-zinc-500 group-hover:text-yellow-400 text-xl">
                ↗
              </span>
            </a>

          </div>

        </div>
      </section>


      {/* BRAND FOOTER */}
      <section className="border-t border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-24 text-center">

          <p className="text-yellow-400 uppercase tracking-[0.35em] text-xs mb-5">
            Kalingo Aroma
          </p>

          <h2 className="text-3xl md:text-5xl font-serif font-semibold">
            Wear the Essence of Odisha
          </h2>

          <div className="w-14 h-px bg-yellow-400 mx-auto my-7" />

          <p className="text-zinc-500 italic font-serif text-lg">
            Wear the essence. Carry the story.
          </p>

        </div>
      </section>

    </main>
  );
}