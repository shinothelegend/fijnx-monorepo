"use client";

import { TopNav } from "@/components/TopNav";
import { SideNav } from "@/components/SideNav";
import { Footer } from "@/components/Footer";
import { useAccount, useReadContract } from "wagmi";
import { contracts } from "@/lib/contracts";

export default function ScorePage() {
  const { address, isConnected } = useAccount();

  const { data: scoreData, isLoading } = useReadContract({
    address: contracts.creditScore.address,
    abi: contracts.creditScore.abi,
    functionName: "getScoreData",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: scoreBand } = useReadContract({
    address: contracts.creditScore.address,
    abi: contracts.creditScore.abi,
    functionName: "getScoreBand",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  type ScoreDataType = {
    score: bigint;
    onTimeRepayments: bigint;
    lateRepayments: bigint;
    totalInvoicesIssued: bigint;
    totalVolumeAED: bigint;
    lastUpdated: bigint;
  };

  const data = scoreData as ScoreDataType | undefined;
  const score = data ? Number(data.score) : 0;
  const band = (scoreBand as string) || "Unrated";
  const onTime = data ? Number(data.onTimeRepayments) : 0;
  const late = data ? Number(data.lateRepayments) : 0;
  const invoices = data ? Number(data.totalInvoicesIssued) : 0;
  const volume = data ? Number(data.totalVolumeAED) / 1e6 : 0;

  const bandColor =
    band.startsWith("AA")
      ? "text-on-tertiary-container"
      : band.startsWith("A")
      ? "text-secondary"
      : band.startsWith("B")
      ? "text-amber-600"
      : "text-error";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopNav />
      <div className="flex flex-1">
        <SideNav />
        <main className="flex-1 p-8 max-w-4xl mx-auto w-full space-y-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-on-background">Credit Score</h1>
            <p className="text-on-surface-variant mt-1">On-chain reputation score for your connected wallet.</p>
          </div>

          {!isConnected ? (
            <div className="glass-card rounded-xl p-12 flex flex-col items-center justify-center gap-4 text-center">
              <span className="material-symbols-outlined text-6xl text-secondary">account_circle</span>
              <h2 className="text-2xl font-bold">Connect Your Wallet</h2>
              <p className="text-on-surface-variant">Connect your wallet to view your on-chain credit score.</p>
            </div>
          ) : isLoading ? (
            <div className="glass-card rounded-xl p-12 flex items-center justify-center">
              <span className="material-symbols-outlined animate-spin text-4xl text-secondary">refresh</span>
            </div>
          ) : (
            <>
              {/* Score Card */}
              <div className="glass-card rounded-2xl p-8 flex flex-col md:flex-row items-center gap-8">
                {/* Circular Score */}
                <div className="relative w-48 h-48 shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e0e3e5"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#712ae2"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${score / 10}, 100`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-black text-on-surface">{score}</span>
                    <span className="text-xs text-on-surface-variant font-mono">/ 1000</span>
                  </div>
                </div>

                {/* Score Details */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-xs text-on-surface-variant font-semibold uppercase tracking-wider">Score Band</p>
                      <p className={`text-4xl font-black ${bandColor}`}>{band}</p>
                    </div>
                    <span className={`material-symbols-outlined text-4xl ${bandColor}`}>verified</span>
                  </div>

                  <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full transition-all duration-1000"
                      style={{ width: `${score / 10}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "On-Time Payments", value: onTime.toString(), icon: "check_circle", color: "text-on-tertiary-container" },
                      { label: "Late Payments", value: late.toString(), icon: "warning", color: "text-amber-600" },
                      { label: "Invoices Issued", value: invoices.toString(), icon: "receipt_long", color: "text-secondary" },
                      { label: "Volume (fAED)", value: volume.toLocaleString(), icon: "payments", color: "text-primary" },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-surface-container-low rounded-xl p-3 border border-outline-variant">
                        <span className={`material-symbols-outlined text-[20px] ${stat.color}`}>{stat.icon}</span>
                        <p className="font-mono text-lg font-bold text-on-surface">{stat.value}</p>
                        <p className="text-[10px] text-on-surface-variant uppercase font-semibold">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-on-surface-variant font-mono">
                    Wallet: {address?.slice(0, 10)}...{address?.slice(-6)}
                  </p>
                </div>
              </div>

              {/* Score Scale Legend */}
              <div className="glass-card rounded-xl p-6">
                <h3 className="font-bold text-xl mb-4">Score Bands</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { range: "800–1000", band: "AAA / AA+", tier: "Tier 1 Institutional", color: "border-on-tertiary-container text-on-tertiary-container" },
                    { range: "600–799", band: "A / BBB", tier: "Verified SME", color: "border-secondary text-secondary" },
                    { range: "400–599", band: "BB / B+", tier: "Developing", color: "border-amber-500 text-amber-600" },
                    { range: "0–399", band: "Unrated", tier: "High Risk", color: "border-error text-error" },
                  ].map((item) => (
                    <div key={item.band} className={`border-2 ${item.color} rounded-xl p-4`}>
                      <p className={`text-xl font-black ${item.color.split(" ")[1]}`}>{item.band}</p>
                      <p className="text-xs text-on-surface-variant font-semibold">{item.tier}</p>
                      <p className="font-mono text-[10px] text-on-surface-variant mt-1">{item.range}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* How to improve */}
              <div className="glass-card rounded-xl p-6">
                <h3 className="font-bold text-xl mb-4">How to Improve Your Score</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { icon: "payments", title: "Repay on Time", desc: "Each on-time repayment adds +10 points. Large invoices earn extra bonus points." },
                    { icon: "receipt_long", title: "Issue More Invoices", desc: "Active SMEs gain +2 points per invoice issuance, up to 600 without repayment history." },
                    { icon: "verified_user", title: "Complete KYC", desc: "Platform-verified KYC unlocks manual score adjustments up to Tier 1." },
                  ].map((item) => (
                    <div key={item.title} className="flex flex-col gap-2 p-4 bg-surface-container-low rounded-xl border border-outline-variant">
                      <span className="material-symbols-outlined text-secondary">{item.icon}</span>
                      <h4 className="font-bold text-sm">{item.title}</h4>
                      <p className="text-xs text-on-surface-variant">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
