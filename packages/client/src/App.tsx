import AuditForm from './components/AuditForm';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 mx-auto w-full max-w-2xl px-5 py-10 sm:py-16">
        <header className="mb-8 sm:mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-lg bg-bigfoot-accent flex items-center justify-center text-slate-900 font-bold">
              BT
            </div>
            <div>
              <p className="text-sm uppercase tracking-wider text-bigfoot-muted">
                Bigfoot Technologies
              </p>
              <p className="text-xs text-slate-500">
                AV &amp; technology services · GA &amp; SC Lowcountry
              </p>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
            Still showing NFL Sunday Ticket?
            <span className="block text-bigfoot-accent">
              Book your $100 on-site audit.
            </span>
          </h1>

          <p className="mt-4 text-slate-300">
            DirecTV no longer offers NFL Sunday Ticket for commercial venues —
            it&rsquo;s now through Everpass. We&rsquo;ll come out, walk the bar,
            and put together a plan for the switch (cable swaps, Everpass gear,
            video matrix — whatever you need).
          </p>

          <p className="mt-3 text-sm text-slate-400">
            The $100 audit fee gets <strong className="text-slate-200">credited
            back</strong> toward any project we do for you.
          </p>
        </header>

        <AuditForm />

        <footer className="mt-12 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Bigfoot Technologies ·{' '}
          <a
            className="hover:text-slate-300"
            href="https://bigfoot-tech.com"
            target="_blank"
            rel="noreferrer"
          >
            bigfoot-tech.com
          </a>
        </footer>
      </main>
    </div>
  );
}
