export function Footer() {
  return (
    <footer className="w-full bg-surface-container border-t border-outline-variant mt-6 py-12 px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="flex flex-col gap-4">
          <span className="text-xl font-black text-on-surface tracking-tight">FijnX</span>
          <p className="text-on-surface-variant text-sm">
            The leading institutional gateway for tokenized trade finance receivables in the MENA region.
          </p>
          <div className="flex gap-4">
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary">public</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary">terminal</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary">share</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant">Marketplace</h4>
          {["Browse Assets", "Liquidity Pools", "Yield Strategies", "Secondary Market"].map((l) => (
            <a key={l} className="text-sm hover:text-secondary transition-colors" href="#">{l}</a>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant">Institutional</h4>
          {["API Documentation", "Custody Solutions", "Governance", "Whitepapers"].map((l) => (
            <a key={l} className="text-sm hover:text-secondary transition-colors" href="#">{l}</a>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant">Legal</h4>
          {["Privacy Policy", "Terms of Service", "Regulatory Disclosure", "Security Audit"].map((l) => (
            <a key={l} className="text-sm hover:text-secondary transition-colors" href="#">{l}</a>
          ))}
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-outline-variant flex justify-between items-center text-xs text-on-surface-variant font-medium">
        <span>© 2024 FijnX Financial Technologies Ltd. Regulated by DFSA.</span>
        <div className="flex gap-6">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span> System Status: Optimal
          </span>
          <span>v2.4.1-stable</span>
        </div>
      </div>
    </footer>
  );
}
