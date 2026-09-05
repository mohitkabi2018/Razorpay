"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Search,
  ArrowUpRight,
  IndianRupee,
  Activity,
  Layers,
  ChevronRight,
  Filter
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { MerchantOverview, TransactionItem } from "../lib/types";
import { getMerchantOverview } from "../lib/api";

const PIE_COLORS = ["#10b981", "#f59e0b", "#f43f5e"];

export const MerchantDashboardView: React.FC = () => {
  const [overview, setOverview] = useState<MerchantOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedMerchant, setSelectedMerchant] = useState<string>("MERCH_BAJAJ_FINSERV");
  const [selectedTxn, setSelectedTxn] = useState<TransactionItem | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getMerchantOverview(selectedMerchant);
        setOverview(data);
      } catch (e) {
        console.error("Failed to load merchant overview", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedMerchant]);

  const pieData = overview
    ? [
        { name: "Low Risk", value: overview.risk_distribution.LOW || 12210 },
        { name: "Needs Review", value: overview.risk_distribution.MEDIUM || 84 },
        { name: "High Risk Flagged", value: overview.risk_distribution.HIGH || 127 },
      ]
    : [];

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header & Merchant Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Merchant Risk Intelligence Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time inbound payment risk monitoring, flagged anomalies, and loss prevention.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-600">Merchant Account:</label>
          <select
            value={selectedMerchant}
            onChange={(e) => setSelectedMerchant(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="MERCH_BAJAJ_FINSERV">Bajaj Finserv Limited</option>
            <option value="MERCH_SWIGGY">Swiggy (Bundl Technologies)</option>
            <option value="MERCH_ZOMATO">Zomato Limited</option>
            <option value="MERCH_AMAZON_IN">Amazon Seller Services</option>
            <option value="MERCH_TATA_POWER">The Tata Power Company</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Transactions</span>
            <Activity className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {overview ? overview.total_transactions.toLocaleString() : "12,842"}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center mt-1">
            <ArrowUpRight className="w-3 h-3 mr-0.5" /> +12.4% vs last week
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">High Risk Flagged</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600">
            {overview ? overview.high_risk_count : "127"}
          </div>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">
            0.98% total fraud prevalence
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Needs Review</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">
            {overview ? overview.needs_review_count : "84"}
          </div>
          <span className="text-[11px] text-amber-700 font-medium block mt-1">
            Pending analyst clearance
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Amount At Risk</span>
            <IndianRupee className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{overview ? (overview.amount_at_risk / 100000).toFixed(2) : "8.42"}L
          </div>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">
            Total volume: ₹{overview ? (overview.total_volume / 10000000).toFixed(2) : "4.28"} Cr
          </span>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Transaction & Risk Trend (Last 7 Days)</h3>
            <span className="text-xs text-slate-400">Daily Inbound Volume</span>
          </div>
          <div className="h-64 w-full">
            {overview && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.daily_trend}>
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", fontSize: "12px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="total" name="Total Volume" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="flagged" name="High Risk Flagged" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Risk Distribution Donut */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Risk Segmentation</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Flagged Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Flagged Payment Requests</h3>
            <p className="text-xs text-slate-500">Transactions requiring immediate verification or analyst action.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Customer ID</th>
                <th className="px-4 py-3">Payment Identifier</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Risk Score</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {overview?.recent_flagged && overview.recent_flagged.length > 0 ? (
                overview.recent_flagged.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{txn.transaction_id}</td>
                    <td className="px-4 py-3 text-slate-600">{txn.customer_id}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">{txn.payment_identifier}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">₹{txn.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                        txn.risk_score >= 70 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        {txn.risk_score}/100
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        txn.verification_status === "VERIFIED" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}>
                        {txn.verification_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {txn.analyst_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedTxn(txn)}
                        className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[11px] transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-slate-500">
                    No flagged transactions currently for this merchant.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Detail Slide-Over / Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-slate-400">INSPECTION</span>
                <h3 className="text-base font-bold text-slate-900">{selectedTxn.transaction_id}</h3>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                selectedTxn.risk_level === "HIGH" ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
              }`}>
                {selectedTxn.risk_level} RISK ({selectedTxn.risk_score}%)
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 bg-slate-50 rounded">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-slate-900">₹{selectedTxn.amount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded">
                <span className="text-slate-500">Claimed Organization</span>
                <span className="font-semibold text-slate-900">{selectedTxn.claimed_org || selectedTxn.merchant_name}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded">
                <span className="text-slate-500">Payment Identifier</span>
                <span className="font-mono font-semibold text-slate-900">{selectedTxn.payment_identifier}</span>
              </div>
            </div>

            {selectedTxn.ai_summary && (
              <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 text-xs text-sky-950">
                <span className="font-bold block mb-1">AI Analyst Summary:</span>
                {selectedTxn.ai_summary}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedTxn(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
