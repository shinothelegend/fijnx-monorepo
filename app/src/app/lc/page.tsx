"use client";

import { TopNav } from "@/components/TopNav";
import { SideNav } from "@/components/SideNav";
import { Footer } from "@/components/Footer";
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
  useAccount,
} from "wagmi";
import { contracts } from "@/lib/contracts";
import { parseUnits, keccak256, toBytes } from "viem";
import { useState } from "react";

const OTHER_INSTRUMENTS = [
  { id: "LC-5591", type: "Raw Materials", beneficiary: "SinoSteel Corp", amount: "120,500 fAED", status: "Funded", statusStyle: "bg-secondary/10 text-secondary" },
  { id: "LC-8832", type: "Logistics Ops", beneficiary: "Maersk Global", amount: "45,000 fAED", status: "Pending", statusStyle: "bg-amber-100 text-amber-800" },
  { id: "LC-4421", type: "Agri-Export", beneficiary: "IndoFarm Co.", amount: "310,000 fAED", status: "Verified", statusStyle: "bg-emerald-100 text-emerald-800" },
];

export default function LCPage() {
  const { address } = useAccount();

  // Create LC form
  const [seller, setSeller] = useState("");
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("30");
  const [description, setDescription] = useState("");

  // Submit docs form
  const [lcIdForDocs, setLcIdForDocs] = useState("");
  const [docText, setDocText] = useState("");

  const {
    writeContract: createLC,
    data: createHash,
    isPending: isCreating,
  } = useWriteContract();

  const {
    writeContract: submitDocs,
    data: docsHash,
    isPending: isSubmitting,
  } = useWriteContract();

  const { isSuccess: createSuccess } = useWaitForTransactionReceipt({ hash: createHash });
  const { isSuccess: docsSuccess } = useWaitForTransactionReceipt({ hash: docsHash });

  const handleCreateLC = (e: React.FormEvent) => {
    e.preventDefault();
    createLC({
      address: contracts.letterOfCredit.address,
      abi: contracts.letterOfCredit.abi,
      functionName: "createLC",
      args: [
        seller as `0x${string}`,
        parseUnits(amount, 6),
        BigInt(days),
        description,
      ],
    });
  };

  const handleSubmitDocs = (e: React.FormEvent) => {
    e.preventDefault();
    const docHash = keccak256(toBytes(docText));
    submitDocs({
      address: contracts.letterOfCredit.address,
      abi: contracts.letterOfCredit.abi,
      functionName: "submitDocuments",
      args: [lcIdForDocs as `0x${string}`, docHash],
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <TopNav />
      <div className="flex min-h-[calc(100vh-64px)]">
        <SideNav />
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Breadcrumb */}
          <header className="mb-6">
            <div className="flex items-center gap-2 text-on-surface-variant mb-2 font-mono text-xs">
              <span>DASHBOARD</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>ACTIVE LC</span>
            </div>
            <h1 className="text-4xl font-extrabold text-on-surface">LC-7721 Management</h1>
          </header>

          <div className="grid grid-cols-12 gap-4">
            {/* Main LC Detail Card */}
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-secondary/10 rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-secondary text-3xl">terminal</span>
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-on-surface">Electronics Import</h2>
                      <p className="font-mono text-xs text-on-surface-variant">INSTRUMENT ID: LC-7721-DIFC</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-on-surface-variant">TOTAL EXPOSURE</p>
                    <p className="mono-text text-2xl text-primary font-bold">250,000 fAED</p>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 mt-1">
                      <span className="material-symbols-outlined text-[14px] mr-1">check_circle</span>
                      On-Chain Verified
                    </span>
                  </div>
                </div>

                {/* Parties */}
                <div className="grid grid-cols-3 gap-6 py-4 border-y border-outline-variant">
                  {[
                    { label: "Beneficiary", value: "TechFlow Global Ltd." },
                    { label: "Issuing Bank", value: "FijnX Institutional" },
                    { label: "Expiry Date", value: "Oct 24, 2025" },
                  ].map((p) => (
                    <div key={p.label}>
                      <p className="text-[11px] font-semibold text-on-surface-variant uppercase mb-1">{p.label}</p>
                      <p className="font-semibold text-base">{p.value}</p>
                    </div>
                  ))}
                </div>

                {/* Execution Timeline */}
                <div className="mt-6">
                  <h3 className="font-mono text-xs font-bold mb-6 uppercase tracking-wider">Execution Timeline</h3>
                  <div className="relative">
                    <div className="absolute left-[15px] top-0 bottom-0 w-[2px] bg-outline-variant" />
                    <div className="space-y-8">
                      {[
                        {
                          done: true,
                          icon: "check",
                          title: "LC Opened",
                          desc: "Smart contract initialized with multi-sig approval.",
                          time: "SEP 12, 09:42 GST",
                          active: false,
                        },
                        {
                          done: true,
                          icon: "check",
                          title: "Funds Escrowed",
                          desc: "250,000 fAED locked in Polygon-native vault.",
                          time: "SEP 13, 14:15 GST",
                          active: false,
                        },
                        {
                          done: false,
                          icon: "sync",
                          title: "Docs Submitted",
                          desc: "Bill of Lading and Commercial Invoice pending review.",
                          time: null,
                          active: true,
                        },
                        {
                          done: false,
                          icon: "lock_clock",
                          title: "Oracle Verification",
                          desc: "Chainlink oracle confirmation of goods receipt.",
                          time: null,
                          active: false,
                        },
                      ].map((step, i) => (
                        <div key={i} className={`relative flex gap-6 items-start ${!step.done && !step.active ? "opacity-50" : ""}`}>
                          <div
                            className={`z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-lg shrink-0 ${
                              step.done
                                ? "bg-secondary text-on-secondary"
                                : step.active
                                ? "bg-secondary-container border-2 border-secondary text-secondary animate-pulse"
                                : "bg-surface-container-highest border border-outline-variant text-on-surface-variant"
                            }`}
                          >
                            <span className="material-symbols-outlined text-sm">{step.icon}</span>
                          </div>
                          <div>
                            <p className={`font-bold text-base leading-tight ${step.active ? "text-secondary" : ""}`}>
                              {step.title}
                            </p>
                            <p className="text-sm text-on-surface-variant">{step.desc}</p>
                            {step.time && (
                              <p className="font-mono text-[10px] text-on-primary-container mt-1 uppercase">{step.time}</p>
                            )}
                            {step.active && (
                              <div className="mt-3 flex gap-2">
                                <button className="px-3 py-1 bg-surface-container-high border border-outline-variant rounded-lg text-sm flex items-center gap-2 hover:bg-surface-variant transition-all">
                                  <span className="material-symbols-outlined text-sm">description</span>
                                  View Docs
                                </button>
                                <button className="px-3 py-1 bg-primary text-on-primary rounded-lg text-sm hover:opacity-90 transition-all">
                                  Fast Track
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Create New LC */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-xl mb-4">Open a New Letter of Credit</h3>
                <form onSubmit={handleCreateLC} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Seller / Beneficiary Address
                    </label>
                    <input
                      required
                      value={seller}
                      onChange={(e) => setSeller(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="0x..."
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Amount (fAED)
                    </label>
                    <input
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="250000"
                      type="number"
                      min="0"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Validity (Days)
                    </label>
                    <input
                      required
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="30"
                      type="number"
                      min="1"
                      max="365"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Trade Description
                    </label>
                    <input
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="Electronics Import – Batch #42"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="w-full py-3 bg-primary text-on-primary rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
                    >
                      {isCreating ? "Confirm in Wallet..." : createSuccess ? "LC Created ✓" : "Create LC & Escrow Funds"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Submit Documents */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-xl mb-4">Submit Shipping Documents</h3>
                <form onSubmit={handleSubmitDocs} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      LC ID (bytes32)
                    </label>
                    <input
                      required
                      value={lcIdForDocs}
                      onChange={(e) => setLcIdForDocs(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="0x..."
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Document Content (hashed on-chain)
                    </label>
                    <input
                      required
                      value={docText}
                      onChange={(e) => setDocText(e.target.value)}
                      className="bg-surface-container-low border-none rounded-lg p-3 focus:ring-2 focus:ring-secondary outline-none font-mono text-xs"
                      placeholder="BillOfLading_XYZCO_Batch42"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 bg-secondary text-on-secondary rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
                    >
                      {isSubmitting ? "Confirm in Wallet..." : docsSuccess ? "Documents Submitted ✓" : "Submit Document Hash"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Other Active Instruments */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                  <h3 className="font-bold text-base text-on-surface">Other Active Instruments</h3>
                  <button className="text-secondary font-semibold text-sm hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low">
                      <tr>
                        {["Instrument", "Beneficiary", "Exposure", "Status", ""].map((h) => (
                          <th key={h} className="px-6 py-3 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {OTHER_INSTRUMENTS.map((row) => (
                        <tr key={row.id} className="hover:bg-surface-container-low/50 transition-all group cursor-pointer">
                          <td className="px-6 py-4">
                            <p className="font-bold text-sm">{row.id}</p>
                            <p className="text-xs text-on-surface-variant">{row.type}</p>
                          </td>
                          <td className="px-6 py-4 text-sm">{row.beneficiary}</td>
                          <td className="px-6 py-4 font-mono text-xs font-bold text-primary">{row.amount}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.statusStyle}`}>
                              {row.status}
                            </span>
                          </td>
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
            </div>

            {/* Right Sidebar */}
            <div className="col-span-12 lg:col-span-4 space-y-4">
              {/* Portfolio Donut */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg text-on-surface mb-6">Portfolio Distribution</h3>
                <div className="relative h-48 flex items-center justify-center">
                  <svg className="w-40 h-40 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-container-highest"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="100,100"
                      strokeWidth="4"
                    />
                    <path
                      className="text-secondary"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="65,100"
                      strokeLinecap="round"
                      strokeWidth="4"
                    />
                    <path
                      className="text-primary"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="25,100"
                      strokeDashoffset="-65"
                      strokeLinecap="round"
                      strokeWidth="4"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="font-mono text-xl font-bold text-primary">825.5k</p>
                    <p className="text-[10px] text-on-surface-variant uppercase font-bold">Total fAED</p>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    { color: "bg-secondary", label: "Active Imports", pct: "65%" },
                    { color: "bg-primary", label: "Export Finance", pct: "25%" },
                    { color: "bg-surface-container-highest", label: "Liquidity Reserve", pct: "10%" },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 ${item.color} rounded-full`} />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <span className="font-mono text-xs font-bold">{item.pct}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification History */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg text-on-surface mb-6">Verification History</h3>
                <div className="space-y-4">
                  {[
                    { icon: "verified", bg: "bg-emerald-100", color: "text-emerald-800", title: "Oracle Confirmation", desc: "Transaction 0x7721...3a verified via Chainlink nodes.", time: "Today, 08:30 AM" },
                    { icon: "token", bg: "bg-blue-100", color: "text-blue-800", title: "Token Mint Success", desc: "Instrument fractionalized into 250,000 asset tokens.", time: "Yesterday, 4:45 PM" },
                    { icon: "warning", bg: "bg-amber-100", color: "text-amber-800", title: "Compliance Alert", desc: "Manual review requested for document metadata mismatch.", time: "Sep 12, 10:20 AM" },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-4 p-3 hover:bg-surface-container-low rounded-lg transition-all border-l-2 border-transparent hover:border-secondary">
                      <div className={`w-10 h-10 ${item.bg} rounded-lg flex items-center justify-center ${item.color} shrink-0`}>
                        <span className="material-symbols-outlined">{item.icon}</span>
                      </div>
                      <div>
                        <p className="font-bold text-sm leading-none">{item.title}</p>
                        <p className="text-xs text-on-surface-variant mt-1">{item.desc}</p>
                        <p className="text-[10px] text-on-primary-container mt-1 uppercase font-bold">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-4 py-2 border border-outline-variant rounded-xl text-sm font-semibold hover:bg-surface-container-low transition-all">
                  Full Audit Log
                </button>
              </div>

              {/* Regulatory Shield */}
              <div className="bg-primary p-6 rounded-xl text-on-primary relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-10">
                  <span className="material-symbols-outlined text-[120px]">account_balance</span>
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-secondary">security</span>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-secondary">DIFC REGULATED</span>
                  </div>
                  <p className="font-semibold text-base leading-tight mb-4">
                    Sovereign Institutional Grade Protection
                  </p>
                  <p className="text-[11px] text-primary-fixed-dim leading-relaxed">
                    Assets held on FijnX are secured by audited smart contracts and compliant with the VARA framework.
                  </p>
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
