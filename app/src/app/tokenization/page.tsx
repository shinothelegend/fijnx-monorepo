"use client";

import { TopNav } from "@/components/TopNav";
import { SideNav } from "@/components/SideNav";
import { Footer } from "@/components/Footer";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { contracts } from "@/lib/contracts";
import { parseUnits } from "viem";
import { useState, useRef } from "react";

export default function TokenizationPage() {
  const [amount, setAmount] = useState("");
  const [yieldBps, setYieldBps] = useState("945");
  const [maturityDays, setMaturityDays] = useState("42");
  const [companyName, setCompanyName] = useState("");
  const [ipfsHash, setIpfsHash] = useState("");
  const [fileName, setFileName] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      // In production, upload to IPFS and get the CID back
      // For MVP, we use the filename as a placeholder hash
      setIpfsHash(`ipfs://QmPlaceholder_${file.name.replace(/\s/g, "_")}`);
    }
  };

  const handleMint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !companyName || !ipfsHash) return;

    writeContract({
      address: contracts.receivable.address,
      abi: contracts.receivable.abi,
      functionName: "mintInvoice",
      args: [
        parseUnits(amount, 6),        // totalAmount in fAED (6 dec)
        BigInt(yieldBps),              // yieldBps (e.g. 945 = 9.45%)
        BigInt(maturityDays),          // maturityDays
        ipfsHash,                      // IPFS CID of invoice PDF
        companyName,                   // company display name
      ],
    });
  };

  const btnLabel = isConfirming
    ? "Broadcasting..."
    : isPending
    ? "Confirm in Wallet..."
    : isSuccess
    ? "Transaction Broadcasted ✓"
    : "Mint & List on Marketplace";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopNav />
      <div className="flex flex-1">
        <SideNav />
        <main className="flex-1 flex flex-col min-h-screen ml-0">
          <section className="p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
            {/* Left: Info Panel */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-white border border-outline-variant rounded-xl p-6 institutional-shadow overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-secondary" />
                <h2 className="text-xl font-bold text-primary mb-4">Fractional Invoice NFTs</h2>
                <p className="text-sm text-on-surface-variant mb-4">
                  Transform your outstanding receivables into liquid assets on the Polygon network.
                  FijnX allows you to mint your verified invoices as ERC-721 tokens, enabling fractional
                  ownership for institutional investors.
                </p>

                <div className="space-y-4 mt-4">
                  {[
                    {
                      icon: "account_balance_wallet",
                      title: "Instant Liquidity",
                      desc: "Access capital immediately by selling fractions of your invoice to the global market.",
                    },
                    {
                      icon: "security",
                      title: "Polygon Security",
                      desc: "Benefiting from Ethereum-grade security with the speed and low cost of Layer 2.",
                    },
                    {
                      icon: "layers",
                      title: "Smart Compliance",
                      desc: "Each NFT contains embedded legal documentation and automated OCR verification.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-4 items-start">
                      <div className="bg-secondary/10 p-2 rounded-lg shrink-0">
                        <span className="material-symbols-outlined text-secondary">{item.icon}</span>
                      </div>
                      <div>
                        <h4 className="text-[11px] text-primary uppercase tracking-wider font-bold">{item.title}</h4>
                        <p className="text-xs text-on-surface-variant">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-on-surface-variant">Network Status</span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-on-tertiary-container uppercase">
                      <span className="w-2 h-2 rounded-full bg-on-tertiary-container" />
                      Polygon Mainnet
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-on-surface-variant">Avg. Gas Price</span>
                    <span className="font-mono text-xs text-primary">32.4 Gwei</span>
                  </div>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-1 gap-4">
                {[
                  { icon: "check_circle", bg: "bg-on-tertiary-container/10", color: "text-on-tertiary-container", label: "Last Verification", value: "Success (Inv #921)" },
                  { icon: "token", bg: "bg-secondary/10", color: "text-secondary", label: "Pending Mints", value: "2 Invoices" },
                  { icon: "gavel", bg: "bg-error/10", color: "text-error", label: "Dispute Lock", value: "None Active" },
                ].map((s) => (
                  <div key={s.label} className="bg-white border border-outline-variant p-4 rounded-xl flex items-center gap-4">
                    <div className={`w-12 h-12 ${s.bg} rounded-full flex items-center justify-center shrink-0`}>
                      <span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span>
                    </div>
                    <div>
                      <p className="text-[10px] text-on-surface-variant font-bold uppercase">{s.label}</p>
                      <p className="font-mono text-xs text-primary font-bold">{s.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Mint Form */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white border border-outline-variant rounded-xl p-6 institutional-shadow">
                <div className="flex justify-between items-center mb-6 border-b border-outline-variant pb-4">
                  <h2 className="text-xl font-bold text-primary">Asset Details</h2>
                  <div className="flex items-center gap-2 px-3 py-1 bg-[#89f5e7]/20 text-on-tertiary-container rounded-full">
                    <span className="material-symbols-outlined text-sm animate-pulse">verified</span>
                    <span className="text-[11px] font-bold uppercase tracking-wide">OCR Validation Active</span>
                  </div>
                </div>

                <form onSubmit={handleMint} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Invoice Amount */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                        Invoice Amount (fAED)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono text-xs">
                          fAED
                        </span>
                        <input
                          required
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full bg-surface-container-low border-none rounded-lg p-3 pl-14 focus:ring-2 focus:ring-secondary focus:bg-white transition-all font-mono text-xs text-primary outline-none"
                          placeholder="50000.00"
                          type="number"
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </div>

                    {/* Annual Yield */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                        Annual Yield (basis points)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono text-xs">
                          bps
                        </span>
                        <input
                          required
                          value={yieldBps}
                          onChange={(e) => setYieldBps(e.target.value)}
                          className="w-full bg-surface-container-low border-none rounded-lg p-3 pl-12 focus:ring-2 focus:ring-secondary focus:bg-white transition-all font-mono text-xs text-primary outline-none"
                          placeholder="945 = 9.45% APY"
                          type="number"
                          min="1"
                          max="5000"
                        />
                      </div>
                      <p className="text-[10px] text-on-surface-variant">
                        {yieldBps ? `= ${(Number(yieldBps) / 100).toFixed(2)}% APY` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Maturity */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                        Maturity (Days)
                      </label>
                      <input
                        required
                        value={maturityDays}
                        onChange={(e) => setMaturityDays(e.target.value)}
                        className="w-full bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary focus:bg-white transition-all font-mono text-xs text-primary outline-none"
                        placeholder="42"
                        type="number"
                        min="1"
                        max="365"
                      />
                    </div>

                    {/* Company Name */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                        Company / Trading Name
                      </label>
                      <input
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary focus:bg-white transition-all font-mono text-xs text-primary outline-none"
                        placeholder="TechLogistics GMBH"
                        type="text"
                      />
                    </div>
                  </div>

                  {/* File Upload */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Proof of Trade (Invoice PDF / Purchase Order)
                    </label>
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer group min-h-[160px]"
                    >
                      <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-secondary text-4xl">upload_file</span>
                      </div>
                      {fileName ? (
                        <div className="text-center">
                          <p className="font-semibold text-primary">{fileName}</p>
                          <p className="text-xs text-on-tertiary-container mt-1">✓ Ready to mint</p>
                        </div>
                      ) : (
                        <>
                          <h3 className="font-semibold text-primary">Drop document here or click to upload</h3>
                          <p className="font-mono text-xs text-on-surface-variant mt-2">
                            Max 25MB. PDF, PNG, JPG supported.
                          </p>
                        </>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                    {ipfsHash && (
                      <p className="font-mono text-[10px] text-on-surface-variant break-all">
                        IPFS: {ipfsHash}
                      </p>
                    )}
                  </div>

                  {/* Advanced Metadata */}
                  <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                      <span className="text-[11px] text-primary uppercase font-bold tracking-wider">
                        Advanced Asset Metadata
                      </span>
                      <span className="material-symbols-outlined">
                        {showAdvanced ? "expand_less" : "expand_more"}
                      </span>
                    </div>
                    {showAdvanced && (
                      <div className="pt-4 grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-on-surface-variant uppercase font-bold">Token Standard</span>
                          <span className="font-mono text-xs">ERC-721 (Unique Invoice)</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-on-surface-variant uppercase font-bold">Network</span>
                          <span className="font-mono text-xs">Polygon PoS (Amoy Testnet)</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-on-surface-variant uppercase font-bold">Platform Fee</span>
                          <span className="font-mono text-xs">0.1% on successful funding</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-on-surface-variant uppercase font-bold">Settlement</span>
                          <span className="font-mono text-xs">fAED (mock AED stablecoin)</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submit Footer */}
                  <div className="pt-4 border-t border-outline-variant">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="flex flex-col text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-on-surface-variant text-xs">Estimated Gas Fee:</span>
                          <span className="font-mono text-xs text-on-tertiary-container">~0.042 MATIC ($0.03)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-on-surface-variant text-xs">Platform Fee:</span>
                          <span className="font-mono text-xs text-primary">0.1% upon successful funding</span>
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={isPending || isConfirming || isSuccess}
                        className={`w-full md:w-auto px-10 py-4 font-semibold text-xl rounded-xl shadow-lg hover:shadow-secondary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 text-white disabled:opacity-70 disabled:cursor-not-allowed ${
                          isSuccess ? "bg-on-tertiary-container" : "bg-primary"
                        }`}
                      >
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {isSuccess ? "verified" : "bolt"}
                        </span>
                        {btnLabel}
                      </button>
                    </div>

                    {error && (
                      <p className="mt-3 text-xs text-error font-mono">
                        Error: {error.message.split("\n")[0]}
                      </p>
                    )}
                    {isSuccess && hash && (
                      <p className="mt-3 text-xs text-on-tertiary-container font-mono break-all">
                        Tx Hash:{" "}
                        <a
                          href={`https://amoy.polygonscan.com/tx/${hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {hash}
                        </a>
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </section>
          <Footer />
        </main>
      </div>
    </div>
  );
}
