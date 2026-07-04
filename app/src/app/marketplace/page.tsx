"use client";

import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { contracts } from "@/lib/contracts";
import { parseUnits } from "viem";
import { useState } from "react";
import Link from "next/link";

const INVOICES = [
  {
    id: 1,
    initials: "TL",
    company: "TechLogistics GMBH",
    sector: "On-Chain",
    sectorColor: "bg-secondary-container/20 text-on-secondary-fixed-variant",
    yield: "9.45% APY",
    faceValue: "450,000 AED",
    faceValueRaw: 450000,
    maturity: "42 Days",
    progress: 78,
    score: "AA+",
    scoreTrend: "trending_up",
    type: "Trade Inv.",
  },
  {
    id: 2,
    initials: "SE",
    company: "SolarEdge Middle East",
    sector: "Energy",
    sectorColor: "bg-primary-fixed text-on-primary-fixed-variant",
    yield: "11.20% APY",
    faceValue: "1,200,000 AED",
    faceValueRaw: 1200000,
    maturity: "18 Days",
    progress: 92,
    score: "AAA",
    scoreTrend: "verified",
    type: "Project Ref.",
  },
  {
    id: 3,
    initials: "AG",
    company: "Al Ghurair Food Sys",
    sector: "High Demand",
    sectorColor: "bg-error-container/20 text-on-error-container",
    yield: "8.75% APY",
    faceValue: "89,500 AED",
    faceValueRaw: 89500,
    maturity: "90 Days",
    progress: 45,
    score: "B++",
    scoreTrend: "trending_flat",
    type: "Supp. Chain",
  },
  {
    id: 4,
    initials: "DR",
    company: "Dubai Robotics Ltd",
    sector: "Technology",
    sectorColor: "bg-secondary-container/20 text-on-secondary-fixed-variant",
    yield: "12.80% APY",
    faceValue: "3,500,000 AED",
    faceValueRaw: 3500000,
    maturity: "120 Days",
    progress: 12,
    score: "A",
    scoreTrend: "verified",
    type: "CapEx Inv.",
  },
];

function InvoiceCard({ inv }: { inv: (typeof INVOICES)[0] }) {
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  const handleInvest = () => {
    // Invest 100 fAED as a demonstration; users can customise the amount
    const amount = parseUnits("100", 6);
    writeContract({
      address: contracts.receivable.address,
      abi: contracts.receivable.abi,
      functionName: "buyFraction",
      args: [BigInt(inv.id), amount],
    });
  };

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant institutional-shadow flex flex-col overflow-hidden hover:border-secondary transition-all group hover:-translate-y-1 duration-200">
      {/* Header */}
      <div className="p-4 border-b border-outline-variant flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center font-bold text-primary text-sm">
            {inv.initials}
          </div>
          <div className="flex flex-col">
            <h3 className="font-bold text-base">{inv.company}</h3>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="bg-on-tertiary-container/10 text-on-tertiary-container text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>{" "}
                Verified
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter ${inv.sectorColor}`}>
                {inv.sector}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-semibold text-on-surface-variant font-mono tracking-wider">YIELD</span>
          <span className="text-xs font-bold text-on-tertiary-container font-mono">{inv.yield}</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">Face Value</span>
            <span className="font-mono text-xs text-primary font-bold">{inv.faceValue}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">Maturity</span>
            <span className="font-mono text-xs text-primary font-bold">{inv.maturity}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-on-surface-variant">Funding Progress</span>
            <span className="text-primary">{inv.progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-surface-container-low rounded-full overflow-hidden">
            <div
              className="h-full bg-secondary rounded-full transition-all"
              style={{ width: `${inv.progress}%` }}
            />
          </div>
        </div>

        {/* Score row */}
        <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-xl border border-outline-variant">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase">Fijn Score</span>
            <div className="flex items-center gap-1">
              <span className="font-bold text-on-tertiary-container">{inv.score}</span>
              <span className="material-symbols-outlined text-on-tertiary-container text-xs">{inv.scoreTrend}</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase">Type</span>
            <span className="font-bold text-sm">{inv.type}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 mt-auto pt-0 flex gap-2">
        <button
          onClick={handleInvest}
          disabled={isPending || isConfirming}
          className="flex-1 bg-primary text-on-primary py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50"
        >
          {isPending || isConfirming ? "Processing..." : "Invest Now"}
        </button>
        <button className="w-12 h-12 flex items-center justify-center border border-outline-variant rounded-xl hover:bg-surface-container-low transition-all">
          <span className="material-symbols-outlined">analytics</span>
        </button>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const [search, setSearch] = useState("");

  const filtered = INVOICES.filter(
    (inv) =>
      search === "" ||
      inv.company.toLowerCase().includes(search.toLowerCase()) ||
      inv.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="max-w-[1440px] mx-auto px-8 py-6 flex flex-col gap-6 flex-1">
        {/* Hero Banner */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-primary p-12 flex flex-col md:flex-row items-center justify-between text-on-primary">
          <div className="relative z-10 flex flex-col gap-4 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-primary-fixed-dim">
              Institutional Receivables
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight">
              Access the World's First Regulated Trade Finance Marketplace.
            </h1>
            <p className="text-on-primary-container text-lg max-w-lg">
              Direct access to institutional-grade SME receivables with real-time on-chain settlement and
              sovereign-level security.
            </p>
            <div className="flex gap-4 mt-4">
              <button className="bg-secondary text-on-secondary px-8 py-3 rounded-full font-bold hover:opacity-90 transition-all">
                Explore Assets
              </button>
              <button className="border border-outline-variant text-on-primary px-8 py-3 rounded-full font-bold hover:bg-white/10 transition-all">
                Institutional API
              </button>
            </div>
          </div>
          <div className="relative z-10 grid grid-cols-2 gap-8 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 mt-8 md:mt-0">
            {[
              { label: "AVG. YIELD", value: "9.2% APY", color: "text-secondary-fixed" },
              { label: "TOTAL VOLUME", value: "12.4M AED", color: "text-white" },
              { label: "ACTIVE INVOICES", value: "1,420", color: "text-white" },
              { label: "ON-CHAIN TXS", value: "84.2K", color: "text-white" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <span className="font-mono text-[10px] text-primary-fixed-dim uppercase tracking-widest">
                  {stat.label}
                </span>
                <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Marketplace Header + Filter */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold">Receivables Marketplace</h2>
              <p className="text-on-surface-variant text-sm">Verified trade assets backed by sovereign-grade compliance.</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
              <span>Live Feed</span>
              <div className="w-2 h-2 rounded-full bg-on-tertiary-container animate-pulse"></div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-surface-container-lowest institutional-shadow rounded-2xl p-4 border border-outline-variant flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[280px] relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                search
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-secondary transition-all outline-none"
                placeholder="Filter by company, sector, or ID..."
              />
            </div>
            {[
              { icon: "sort", label: "Yield: High to Low" },
              { icon: "calendar_today", label: "Maturity: < 60 Days" },
              { icon: "shield", label: "Score: A+ Only" },
            ].map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-2 bg-surface-container-low px-4 py-3 rounded-xl border border-outline-variant cursor-pointer hover:bg-surface-variant/50 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">{f.icon}</span>
                <span className="text-sm font-medium">{f.label}</span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            ))}
            <button className="bg-secondary text-on-secondary px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-all text-sm">
              <span className="material-symbols-outlined text-[18px]">tune</span>
              Applied Filters (2)
            </button>
          </div>
        </div>

        {/* Asset Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((inv) => (
            <InvoiceCard key={inv.id} inv={inv} />
          ))}
        </div>

        {/* Yield Chart + Compliance Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Yield Performance */}
          <div className="lg:col-span-2 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant institutional-shadow flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-xl">Yield Performance Index</h3>
              <div className="flex gap-2">
                {["1W", "1M", "ALL"].map((p) => (
                  <button
                    key={p}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${p === "1M" ? "bg-primary text-on-primary" : "bg-surface-container-low"}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-full h-48 bg-surface-container-low rounded-xl flex items-end px-8 pb-4 gap-4 relative overflow-hidden">
              {[{ h: 40, v: "8.2%" }, { h: 55, v: "8.6%" }, { h: 45, v: "8.4%" }, { h: 70, v: "9.0%" }, { h: 90, v: "9.2%" }].map((bar, i) => (
                <div key={i} className="flex-1 relative group" style={{ height: `${bar.h}%`, background: `rgba(113,42,226,${0.2 + i * 0.15})`, borderRadius: "6px 6px 0 0" }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-on-primary text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.v}
                  </div>
                </div>
              ))}
              <div className="absolute bottom-0 left-0 w-full h-[1px] bg-outline-variant"></div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-bold">BENCHMARK</span>
                  <span className="text-sm font-bold">SOFR + 4.2%</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-bold">VOLATILITY</span>
                  <span className="text-sm font-bold text-on-tertiary-container">LOW</span>
                </div>
              </div>
              <button className="text-secondary font-bold text-sm flex items-center gap-1 hover:underline">
                Download Report <span className="material-symbols-outlined text-sm">download</span>
              </button>
            </div>
          </div>

          {/* Compliance Card */}
          <div className="bg-primary p-6 rounded-2xl text-on-primary flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl" />
            <div className="flex flex-col gap-2 relative z-10">
              <span className="material-symbols-outlined text-secondary-fixed text-4xl">verified_user</span>
              <h3 className="font-bold text-xl">Sovereign Compliance</h3>
              <p className="text-sm text-primary-fixed-dim">
                All assets on FijnX are vetted through our DIFC-regulated KYC/AML engine and settled via
                on-chain smart contracts.
              </p>
            </div>
            <div className="flex flex-col gap-3 mt-8 relative z-10">
              {[
                { icon: "token", label: "ERC-1400 Security Standards" },
                { icon: "gavel", label: "ADGM Virtual Asset Framework" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs font-bold bg-white/10 p-2 rounded-lg border border-white/5">
                  <span className="material-symbols-outlined text-sm text-secondary-fixed">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <button className="mt-6 w-full py-3 bg-white text-primary rounded-xl font-bold text-sm hover:opacity-90 transition-all relative z-10">
              Review Protocol Docs
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
