export default function Home() {
  return (
    <main className="inkly-radial-bg min-h-screen">
      <section className="mx-auto flex min-h-[calc(100vh-72px)] max-w-6xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="mb-3 inline-flex items-center rounded-full border border-zinc-800 bg-[#141414]/80 px-3 py-1 text-xs text-zinc-300">
          Notes that think with you
        </p>
        <h1 className="text-6xl font-bold tracking-tight text-[#FAFAFA] drop-shadow-[0_0_16px_rgba(168,85,247,0.4)] md:text-7xl">
          Inkly
        </h1>
        <p className="mt-4 max-w-xl text-base text-zinc-400 md:text-lg">
          Minimal, focused note taking with premium speed and clarity.
        </p>

        <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href="/login"
            className="rounded-2xl bg-[#A855F7] px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C084FC] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
          >
            Get Started
          </a>
          <a
            href="/login"
            className="rounded-2xl border border-zinc-800 bg-[#141414]/80 px-6 py-3 text-sm font-medium text-zinc-100 transition-all duration-300 hover:border-[#A855F7] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
          >
            Login
          </a>
        </div>

        <div className="mt-16 grid w-full gap-4 md:grid-cols-3">
          {[
            {
              title: "Lightning Fast",
              description: "Capture thoughts instantly with zero friction.",
              icon: "⚡",
            },
            {
              title: "Always Synced",
              description: "Your notes stay available on every device.",
              icon: "☁",
            },
            {
              title: "Beautifully Minimal",
              description: "Distraction-free writing in a clean workspace.",
              icon: "✦",
            },
          ].map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-zinc-800 bg-[#141414]/85 p-6 text-left transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            >
              <p className="text-lg">{feature.icon}</p>
              <h2 className="mt-3 text-lg font-semibold text-[#FAFAFA]">{feature.title}</h2>
              <p className="mt-2 text-sm text-zinc-400">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-900 px-6 py-5 text-center text-sm text-zinc-500">
        © 2025 Inkly. Made with ⚡
      </footer>
    </main>
  );
}
