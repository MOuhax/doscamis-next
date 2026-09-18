export default function NewsletterForm() {
  return (
    <form>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          name="email"
          id="newsletter-email"
          placeholder="Inserisci la tua email"
          className="flex-1 px-5 py-3.5 text-sm bg-white/10 border border-white/20 rounded-full text-white placeholder:text-white/50 outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 transition-all"
          required
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold text-white transition-all duration-200 rounded-full bg-coral hover:bg-coral-dark hover:shadow-lg hover:-translate-y-0.5"
        >
          Iscriviti
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
      <p className="mt-3 text-xs text-white/50">
        Niente spam, cancellati quando vuoi
      </p>
    </form>
  );
}
