"use client";

import { TopNav } from "@/components/TopNav";
import { SideNav } from "@/components/SideNav";
import { Footer } from "@/components/Footer";
import { useAccount, useReadContract } from "wagmi";
import { contracts } from "@/lib/contracts";
import Link from "next/link";

const recentActivity = [
  {
    icon: "token",
    iconBg: "bg-[#89f5e7]/20",
    iconColor: "text-on-tertiary-container",
    title: "Invoice Minted #1024",
    sub: "Counterparty: Jumeirah Trading",
    amount: "AED 124,000",
    status: "On-Chain",
    statusColor: "text-on-tertiary-container",
    dot: "bg-tertiary-fixed-dim",
    time: "2h ago",
  },
  {
    icon: "verified",
    iconBg: "bg-secondary-fixed/20",
    iconColor: "text-secondary",
    title: "LC Verified – Jebel Ali Port",
    sub: "Logistics: DP World Global",
    amount: "AED 45,200",
    status: "Verified",
    statusColor: "text-secondary",
    dot: "bg-secondary",
    time: "5h ago",
  },
  {
    icon: "move_to_inbox",
    iconBg: "bg-surface-container-high",
    iconColor: "text-primary",
    title: "Payment Received",
    sub: "Origin: Saudi Industrial Fund",
    amount: "AED 310,000",
    status: "Settled",
    statusColor: "text-on-tertiary-container",
    dot: "bg-tertiary-fixed",
    time: "Yesterday",
  },
];

export default function DashboardPage() {
  const { address } = useAccount();

  const { data: score } = useReadContract({
    address: contracts.creditScore.address,
    abi: contracts.creditScore.abi,
    functionName: "scores",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const scoreNum = score ? Number((score as { score: bigint }).score) : 842;

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <div className="flex flex-1">
        <SideNav />
        <main className="flex-1 p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-4xl font-extrabold text-on-background tracking-tight">Institutional Dashboard</h2>
              <p className="text-on-surface-variant mt-1">
                Welcome back, Horizon Logistics SME. Your trade liquidity is optimized.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono bg-secondary/10 text-secondary px-3 py-1 rounded-full border border-secondary/20">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              ON-CHAIN SECURED
            </div>
          </div>

          {/* Bento Top Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Credit Score */}
            <div className="md:col-span-4 glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Sovereign Credit Score
                  </span>
                  <span className="material-symbols-outlined text-secondary">verified</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-5xl font-black text-on-surface">{scoreNum}</h3>
                  <span className="text-on-surface-variant font-mono">/ 1000</span>
                </div>
                <div className="mt-4 h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full shadow-[0_0_8px_rgba(113,42,226,0.5)] transition-all"
                    style={{ width: `${(scoreNum / 1000) * 100}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-on-surface-variant">
                  Status:{" "}
                  <span className="text-on-tertiary-container font-semibold">
                    Tier 1 Institutional
                  </span>
                </p>
              </div>
              <Link
                href="/score"
                className="mt-8 text-secondary font-mono text-xs flex items-center gap-1 hover:underline"
              >
                View Compliance Audit
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>

            {/* Receivables */}
            <div className="md:col-span-4 glass-card p-6 rounded-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Receivables Funded
                  </span>
                  <span className="material-symbols-outlined text-on-tertiary-container">payments</span>
                </div>
                <div className="mono-text text-2xl font-bold text-on-surface">AED 1,240,000</div>
                <div className="flex items-center gap-1 mt-2 text-[10px] text-on-tertiary-container bg-tertiary-fixed/20 w-fit px-2 py-0.5 rounded font-bold">
                  <span className="material-symbols-outlined text-[12px]">trending_up</span>
                  +12.4% vs last month
                </div>
              </div>
              <div className="mt-6">
                <span className="text-xs text-on-surface-variant self-center">+4 active counterparties</span>
              </div>
            </div>

            {/* Active LCs */}
            <div className="md:col-span-4 glass-card p-6 rounded-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Active Letters of Credit
                  </span>
                  <span className="material-symbols-outlined text-secondary">description</span>
                </div>
                <div className="mono-text text-2xl font-bold text-on-surface">AED 850,200</div>
                <p className="text-sm text-on-surface-variant mt-2">6 Active documents pending port clearance.</p>
              </div>
              <div className="mt-6">
                <Link
                  href="/lc"
                  className="w-full py-2 border border-secondary text-secondary font-mono text-xs rounded-lg hover:bg-secondary/5 transition-colors block text-center"
                >
                  Manage Documentation
                </Link>
              </div>
            </div>

            {/* Pro Tip Banner */}
            <div className="md:col-span-12 bg-primary-container text-on-primary-fixed p-4 rounded-xl flex flex-col md:flex-row items-center gap-4 border border-outline/20">
              <div className="bg-secondary p-3 rounded-xl">
                <span className="material-symbols-outlined text-white">lightbulb</span>
              </div>
              <div className="flex-1 text-center md:text-left">
                <h4 className="text-lg font-semibold text-white">
                  Pro Tip: Unlock Immediate Liquidity
                </h4>
                <p className="text-sm text-on-primary-container">
                  You have AED 450k in un-minted invoices. Use{" "}
                  <strong>Invoice Discounting</strong> to receive funds in 24 hours at a 1.2% rate.
                </p>
              </div>
              <Link
                href="/tokenization"
                className="bg-white text-primary font-mono text-xs px-6 py-2 rounded-full whitespace-nowrap hover:bg-surface-variant transition-colors"
              >
                Get Discounted Now
              </Link>
            </div>

            {/* Recent Activity Table */}
            <div className="md:col-span-8 glass-card rounded-xl overflow-hidden">
              <div className="p-4 border-b border-outline-variant flex items-center justify-between">
                <h3 className="text-xl font-semibold text-on-surface">Recent Activity</h3>
                <button className="text-secondary font-mono text-xs hover:underline">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-surface-container-low text-on-surface-variant text-xs uppercase">
                    <tr>
                      <th className="px-6 py-4 font-semibold tracking-wider">Transaction Details</th>
                      <th className="px-6 py-4 font-semibold tracking-wider">Amount / Status</th>
                      <th className="px-6 py-4 font-semibold tracking-wider">Time</th>
                      <th className="px-6 py-4 text-right font-semibold tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {recentActivity.map((row, i) => (
                      <tr
                        key={i}
                        className="hover:bg-surface-variant/20 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded ${row.iconBg} flex items-center justify-center ${row.iconColor}`}>
                              <span className="material-symbols-outlined text-[18px]">{row.icon}</span>
                            </div>
                            <div>
                              <div className="font-semibold text-sm">{row.title}</div>
                              <div className="text-xs text-on-surface-variant">{row.sub}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="mono-text font-bold text-sm text-on-surface">{row.amount}</div>
                          <div className={`flex items-center gap-1 text-[10px] ${row.statusColor} uppercase tracking-widest font-bold`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${row.dot}`}></span>
                            {row.status}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-on-surface-variant">{row.time}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">
                            chevron_right
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Vault Widget */}
            <div className="md:col-span-4 space-y-4">
              <div className="glass-card p-6 rounded-xl border-2 border-secondary/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                    lock
                  </span>
                  <h3 className="text-xl font-semibold">Vault Status</h3>
                </div>
                <div className="space-y-4">
                  <div className="p-3 bg-white rounded-lg border border-outline-variant">
                    <div className="text-xs text-on-surface-variant uppercase mb-1 font-semibold">Vault Address</div>
                    <div className="mono-text text-sm truncate text-on-surface">
                      {address ? `${address.slice(0, 10)}...${address.slice(-6)}` : "0x71C765...d897"}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-xs tracking-wide">Biometric Key Management</div>
                    <div className="w-8 h-4 bg-secondary rounded-full relative">
                      <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
