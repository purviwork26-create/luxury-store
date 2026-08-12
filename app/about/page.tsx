export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black text-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,179,8,0.14),transparent_45%)]" />

        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32 text-center">
          <p className="text-yellow-400 uppercase tracking-[0.45em] text-xs md:text-sm mb-6">
            The Story Behind The Scent
          </p>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-semibold tracking-tight">
            Kalingo Aroma
          </h1>

          <div className="w-20 h-px bg-yellow-400 mx-auto my-8" />

          <p className="text-xl md:text-3xl text-zinc-300 italic font-serif">
            Wear the Essence of Odisha
          </p>

          <p className="max-w-2xl mx-auto mt-8 text-zinc-500 leading-8 text-sm md:text-base">
            A fragrance house inspired by the heritage, beauty and timeless
            spirit of Odisha.
          </p>
        </div>
      </section>


      {/* BRAND STORY */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28">
        <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-12 md:gap-20 items-start">

          <div>
            <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
              Our Story
            </p>

            <h2 className="text-4xl md:text-5xl font-serif font-semibold leading-tight">
              A fragrance inspired by a land of stories.
            </h2>
          </div>

          <div className="space-y-6 text-zinc-400 leading-8 text-base md:text-lg">

            <p>
              Kalingo Aroma was born from a simple idea — to transform the
              soul of Odisha into fragrance.
            </p>

            <p>
              Inspired by the rich heritage, timeless architecture,
              breathtaking landscapes, and vibrant traditions of Odisha,
              Kalingo Aroma creates perfumes that tell stories beyond scent.
            </p>

            <p>
              From the misty beauty of Chilika to the golden grandeur of
              Konark, from the untamed spirit of Odisha’s forests to the
              warmth of its ancient traditions, every fragrance is inspired
              by a different chapter of our homeland.
            </p>

          </div>
        </div>
      </section>


      {/* QUOTE */}
      <section className="border-y border-zinc-800 bg-zinc-950">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-24 text-center">

          <p className="text-3xl md:text-5xl font-serif leading-tight text-white">
            “We believe perfume is more than a fragrance.”
          </p>

          <div className="flex justify-center gap-3 mt-8 text-yellow-400">
            <span>It is a memory.</span>
            <span>•</span>
            <span>It is an emotion.</span>
            <span>•</span>
            <span>It is an identity.</span>
          </div>

        </div>
      </section>


      {/* EXPERIENCE */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28">

        <div className="grid md:grid-cols-2 gap-16 items-center">

          <div>
            <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
              Our Philosophy
            </p>

            <h2 className="text-4xl md:text-5xl font-serif font-semibold leading-tight mb-7">
              Rooted in tradition.
              <br />
              Created for today.
            </h2>

            <div className="space-y-5 text-zinc-400 leading-8">

              <p>
                Our creations are thoughtfully designed for the modern
                generation while staying rooted in the cultural richness
                of Odisha.
              </p>

              <p>
                Each bottle carries a story — crafted to let you experience
                Odisha, wherever you are in the world.
              </p>

            </div>
          </div>


          <div className="relative">
            <div className="aspect-[4/5] rounded-[2rem] border border-zinc-800 bg-gradient-to-br from-zinc-900 via-black to-zinc-950 flex items-center justify-center overflow-hidden">

              <div className="absolute w-72 h-72 rounded-full bg-yellow-400/10 blur-3xl" />

              <div className="relative text-center px-8">
                <p className="text-yellow-400 uppercase tracking-[0.35em] text-xs mb-5">
                  Kalingo Aroma
                </p>

                <div className="text-7xl md:text-8xl font-serif text-white">
                  KA
                </div>

                <div className="w-12 h-px bg-yellow-400 mx-auto my-5" />

                <p className="text-zinc-500 text-sm tracking-widest uppercase">
                  Wear The Essence
                </p>
              </div>

            </div>
          </div>

        </div>
      </section>


      {/* VISION */}
      <section className="bg-zinc-950 border-y border-zinc-800">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-24">

          <div className="max-w-3xl">
            <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
              Our Vision
            </p>

            <h2 className="text-4xl md:text-5xl font-serif font-semibold mb-7">
              Odisha, experienced through fragrance.
            </h2>

            <p className="text-zinc-400 text-base md:text-lg leading-8">
              To introduce Odisha to the world through the art of perfumery
              and build a fragrance house that represents Indian heritage
              with a modern, luxurious identity.
            </p>
          </div>

        </div>
      </section>


      {/* OUR PROMISE */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28">

        <div className="text-center mb-14">
          <p className="text-yellow-400 uppercase tracking-[0.3em] text-xs mb-4">
            Our Promise
          </p>

          <h2 className="text-4xl md:text-5xl font-serif font-semibold">
            Crafted with intention.
          </h2>

          <p className="text-zinc-500 max-w-2xl mx-auto mt-5 leading-7">
            At Kalingo Aroma, we strive to create fragrances that are
            elegant, memorable and meaningful.
          </p>
        </div>


        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">

          <div className="border border-zinc-800 bg-zinc-950 rounded-2xl p-6 hover:border-yellow-400/40 transition">
            <div className="text-yellow-400 text-2xl mb-5">01</div>
            <h3 className="font-semibold mb-3">
              Authentic Stories
            </h3>
            <p className="text-zinc-500 text-sm leading-6">
              Inspired by authentic stories and cultural heritage.
            </p>
          </div>


          <div className="border border-zinc-800 bg-zinc-950 rounded-2xl p-6 hover:border-yellow-400/40 transition">
            <div className="text-yellow-400 text-2xl mb-5">02</div>
            <h3 className="font-semibold mb-3">
              Timeless Elegance
            </h3>
            <p className="text-zinc-500 text-sm leading-6">
              Elegant, memorable and contemporary fragrances.
            </p>
          </div>


          <div className="border border-zinc-800 bg-zinc-950 rounded-2xl p-6 hover:border-yellow-400/40 transition">
            <div className="text-yellow-400 text-2xl mb-5">03</div>
            <h3 className="font-semibold mb-3">
              For Everyone
            </h3>
            <p className="text-zinc-500 text-sm leading-6">
              Designed for both men and women.
            </p>
          </div>


          <div className="border border-zinc-800 bg-zinc-950 rounded-2xl p-6 hover:border-yellow-400/40 transition">
            <div className="text-yellow-400 text-2xl mb-5">04</div>
            <h3 className="font-semibold mb-3">
              Carefully Selected
            </h3>
            <p className="text-zinc-500 text-sm leading-6">
              Created with carefully selected fragrance ingredients.
            </p>
          </div>


          <div className="border border-zinc-800 bg-zinc-950 rounded-2xl p-6 hover:border-yellow-400/40 transition">
            <div className="text-yellow-400 text-2xl mb-5">05</div>
            <h3 className="font-semibold mb-3">
              Lasting Memories
            </h3>
            <p className="text-zinc-500 text-sm leading-6">
              Made to turn everyday moments into lasting memories.
            </p>
          </div>

        </div>
      </section>


      {/* FINAL BRAND STATEMENT */}
      <section className="border-t border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 py-24 md:py-32 text-center">

          <p className="text-zinc-500 uppercase tracking-[0.35em] text-xs mb-6">
            Kalingo Aroma
          </p>

          <h2 className="text-3xl md:text-5xl font-serif font-semibold leading-tight">
            From the land of Kalinga
            <br />
            to the world.
          </h2>

          <div className="w-16 h-px bg-yellow-400 mx-auto my-8" />

          <p className="text-yellow-400 text-xl md:text-2xl italic font-serif">
            Wear the essence. Carry the story.
          </p>

        </div>
      </section>

    </main>
  );
}