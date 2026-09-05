"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  Phone,
  Building2,
  CreditCard,
  MessageSquare,
  IndianRupee,
  Layers,
  Lock,
  Flame,
  Check,
  X,
  HelpCircle,
  Clock
} from "lucide-react";
import { PaymentVerificationRequest, PaymentVerificationResponse, PresetScenario } from "../lib/types";
import { verifyPaymentRequest, getPresetScenarios } from "../lib/api";
import { EvidenceModal } from "./EvidenceModal";

interface CustomerVerificationViewProps {
  onNavigateToAnalyst?: (txnId: string) => void;
}

export const CustomerVerificationView: React.FC<CustomerVerificationViewProps> = ({ onNavigateToAnalyst }) => {
  const formRef = useRef<HTMLFormElement | null>(null);
  const scenariosRef = useRef<HTMLDivElement | null>(null);

  const [formData, setFormData] = useState<PaymentVerificationRequest>({
    claimed_org: "Bajaj Finserv",
    payment_identifier: "bajajfinserv-demo@riskpilot",
    phone_number: "+91 86980 10101",
    amount: 8450,
    message_received: "Dear Customer, your EMI for Loan Acc #88219 is due on 28th. Please pay ₹8,450 to avoid overdue charges.",
    velocity_1h: 1,
    velocity_24h: 1,
    new_device: false,
    new_payment_destination: false,
    hour_of_day: 14,
    customer_account_age_days: 480
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PaymentVerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [isEvidenceOpen, setIsEvidenceOpen] = useState<boolean>(false);
  const [scenarios, setScenarios] = useState<PresetScenario[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("A");

  useEffect(() => {
    async function loadScenarios() {
      const data = await getPresetScenarios();
      if (data && data.length > 0) {
        setScenarios(data);
      }
    }
    loadScenarios();
  }, []);

  const handleScenarioSelect = (presetKey: string, sc?: PresetScenario) => {
    setSelectedScenarioId(presetKey);
    if (sc) {
      setFormData(sc.data);
    }
    setResult(null);
    setError(null);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await verifyPaymentRequest(formData);
      setResult(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to verify payment request. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Evidence Modal */}
      <EvidenceModal
        isOpen={isEvidenceOpen}
        onClose={() => setIsEvidenceOpen(false)}
        result={result}
      />

      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4 pt-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 bg-sky-50 text-sky-700 rounded-full text-xs font-bold border border-sky-200 shadow-xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Payment Risk & Identity Verification</span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Verify Before You Pay
        </h1>
        
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium">
          Check available identity evidence, understand transaction risk, and verify suspicious requests before money leaves your account.
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
          >
            <Shield className="w-4 h-4 text-sky-400" />
            <span>Verify a Payment Request</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => scenariosRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm rounded-xl border border-slate-300 shadow-xs transition-all flex items-center space-x-2"
          >
            <Layers className="w-4 h-4 text-sky-600" />
            <span>Try Demo Scenarios (1-Click)</span>
          </button>
        </div>

        {/* Mandatory Customer Safety Notice Banner */}
        <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-200/90 flex items-center justify-center space-x-2 text-xs text-amber-900 font-medium max-w-2xl mx-auto shadow-xs">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            <strong>Customer Safety Notice:</strong> Never enter your OTP, UPI PIN, CVV, password, or banking credentials into RiskPilot.
          </span>
        </div>
      </div>

      {/* Demonstration Scenario Quick Bar (Scenarios A through E with Hero Scenario C) */}
      <div ref={scenariosRef} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs max-w-4xl mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Pitch Demonstration Scenarios (1-Click Presets)
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">5 Tested Archetypes</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
          {[
            {
              id: "A",
              title: "Scenario A",
              name: "Demo EMI Repayment",
              org: "Bajaj Finserv",
              vpa: "bajajfinserv-demo@riskpilot",
              amt: 8450,
              badge: "Verified Demo",
              badgeStyle: "bg-emerald-100 text-emerald-800 border-emerald-200",
              desc: "Matches registered demonstration record with expected EMI amount.",
              isHero: false
            },
            {
              id: "B",
              title: "Scenario B",
              name: "Fake Recovery Spoof",
              org: "Bajaj Finserv",
              vpa: "bajaj.recovery.desk99@demo-psp",
              amt: 8450,
              badge: "Unverified Spoof",
              badgeStyle: "bg-rose-100 text-rose-800 border-rose-200",
              desc: "Unregistered handle using brand keywords and coercive threats.",
              isHero: false
            },
            {
              id: "C",
              title: "Scenario C ★",
              name: "Midnight Surge",
              org: "Swiggy",
              vpa: "swiggy-demo@riskpilot",
              amt: 28500,
              badge: "Hero Demo",
              badgeStyle: "bg-amber-500 text-white border-amber-600 font-black animate-pulse",
              desc: "Verified merchant identity BUT highly anomalous midnight burst.",
              isHero: true
            },
            {
              id: "D",
              title: "Scenario D",
              name: "Routine Order",
              org: "Zomato",
              vpa: "zomato-demo@riskpilot",
              amt: 480,
              badge: "Routine Normal",
              badgeStyle: "bg-emerald-100 text-emerald-800 border-emerald-200",
              desc: "Normal lunch order matching registered demonstration record.",
              isHero: false
            },
            {
              id: "E",
              title: "Scenario E",
              name: "Power Disconnect Threat",
              org: "Tata Power",
              vpa: "power.disconnect.urgent@demo-psp",
              amt: 4290,
              badge: "Phishing Threat",
              badgeStyle: "bg-rose-100 text-rose-800 border-rose-200",
              desc: "Electricity blackout threat directing funds to personal VPA.",
              isHero: false
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                const sc = scenarios.find((s) => s.id.toLowerCase().includes(item.id.toLowerCase()));
                if (sc) {
                  handleScenarioSelect(item.id, sc);
                } else {
                  setFormData({
                    claimed_org: item.org,
                    payment_identifier: item.vpa,
                    amount: item.amt,
                    phone_number: item.id === "A" ? "+91 86980 10101" : item.id === "C" ? "+91 80 6746 6724" : "+91 98231 44102",
                    message_received: item.id === "C"
                      ? "Swiggy bulk party order authorization."
                      : item.id === "E"
                      ? "Dear consumer your electricity will be disconnected tonight at 9:30 PM. Pay ₹4,290 immediately to power.disconnect.urgent@demo-psp."
                      : `Payment request for ${item.org}.`,
                    velocity_1h: item.id === "C" ? 5 : 1,
                    velocity_24h: item.id === "C" ? 9 : 2,
                    new_device: item.id === "C" || item.id === "E",
                    new_payment_destination: item.id !== "A" && item.id !== "D",
                    hour_of_day: item.id === "C" ? 2 : 14,
                    customer_account_age_days: 365
                  });
                  handleScenarioSelect(item.id);
                }
              }}
              className={`text-left p-3 rounded-2xl border transition-all text-xs flex flex-col justify-between space-y-2 ${
                item.isHero
                  ? "border-amber-400 bg-amber-50/50 hover:bg-amber-50 shadow-xs ring-1 ring-amber-300"
                  : selectedScenarioId === item.id
                  ? "border-sky-500 bg-sky-50/50 shadow-xs"
                  : "border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-extrabold text-slate-900">{item.title}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${item.badgeStyle}`}>
                    {item.badge}
                  </span>
                </div>
                <div className="font-bold text-slate-800 text-[11px] leading-tight">{item.name}</div>
                <div className="text-[10px] text-slate-500 font-mono truncate mt-0.5">{item.vpa}</div>
              </div>
              <p className="text-[10px] text-slate-600 leading-normal line-clamp-2">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form & Result Container */}
      <div className="max-w-4xl mx-auto">
        {!result ? (
          /* Input Form */
          <form
            ref={formRef}
            onSubmit={handleVerify}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
          >
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-black">
                1
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Verify a Payment Request</h2>
                <p className="text-xs text-slate-500">
                  Enter details from the call, SMS, WhatsApp message, or payment link you received.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Claimed Org */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Claimed Organization / Merchant</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bajaj Finserv, Tata Power, Swiggy"
                  value={formData.claimed_org}
                  onChange={(e) => setFormData({ ...formData, claimed_org: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-slate-900 font-medium"
                />
              </div>

              {/* Payment Identifier */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <span>Payment Identifier / UPI VPA</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. bajajfinserv-demo@riskpilot or payee@demo-psp"
                  value={formData.payment_identifier}
                  onChange={(e) => setFormData({ ...formData, payment_identifier: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-slate-900"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>Contact Phone / Caller Number (Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="+91 86980 10101"
                  value={formData.phone_number || ""}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-slate-900"
                />
              </div>

              {/* Requested Amount */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                  <span>Requested Amount (₹)</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="8450"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Message Received */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                <span>Message Received / Call Context</span>
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Your EMI is overdue. Pay immediately to avoid legal penalty..."
                value={formData.message_received || ""}
                onChange={(e) => setFormData({ ...formData, message_received: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-slate-900"
              />
            </div>

            {/* Advanced Context Toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                <span>{showAdvanced ? "Hide contextual behavioral signals" : "+ Configure contextual behavioral signals (Device, Velocity, Time)"}</span>
                {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showAdvanced && (
                <div className="mt-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">1-Hour Velocity (Payments)</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.velocity_1h || 1}
                      onChange={(e) => setFormData({ ...formData, velocity_1h: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Hour of Day (0-23)</label>
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={formData.hour_of_day || 14}
                      onChange={(e) => setFormData({ ...formData, hour_of_day: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div className="flex items-center pt-5 space-x-2">
                    <input
                      type="checkbox"
                      id="newDevice"
                      checked={formData.new_device || false}
                      onChange={(e) => setFormData({ ...formData, new_device: e.target.checked })}
                      className="w-4 h-4 rounded text-sky-600"
                    />
                    <label htmlFor="newDevice" className="font-semibold text-slate-700">
                      Unrecognized New Device
                    </label>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {error}
              </div>
            )}

            {/* Submit CTA */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Evaluating Demonstration Registry & ML Risk Engine...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 text-sky-400" />
                    <span>VERIFY PAYMENT REQUEST</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Visual Verification Result Display */
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden transition-all space-y-0">
            {/* Status Header Banner */}
            <div
              className={`p-6 sm:p-8 text-center text-white relative overflow-hidden ${
                result.status === "VERIFIED"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-700"
                  : result.status === "VERIFY BEFORE PAYING"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600"
                  : "bg-gradient-to-r from-rose-600 to-red-700"
              }`}
            >
              <div className="inline-flex items-center justify-center p-3 bg-white/15 rounded-2xl backdrop-blur-xs mb-3 shadow-inner">
                {result.status === "VERIFIED" ? (
                  <ShieldCheck className="w-10 h-10 text-white" />
                ) : result.status === "VERIFY BEFORE PAYING" ? (
                  <AlertTriangle className="w-10 h-10 text-white" />
                ) : (
                  <ShieldAlert className="w-10 h-10 text-white" />
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                {result.status}
              </h2>

              <div className="mt-2 inline-flex items-center space-x-3 bg-black/20 backdrop-blur-xs px-4 py-1.5 rounded-full text-xs font-semibold">
                <span>Risk Score: <strong>{result.risk_score}/100</strong></span>
                <span>•</span>
                <span>Risk Level: <strong>{result.risk_level}</strong></span>
                <span>•</span>
                <span>Recommendation: <strong>{result.recommendation}</strong></span>
              </div>
            </div>

            {/* Structured Result Body */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Hierarchy 1 & 2: Explicit Identity vs Transaction Risk Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Identity Card */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    1. Demonstration Identity Verification
                  </span>
                  <div className="flex items-center space-x-2">
                    {result.identity_status === "VERIFIED" ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center space-x-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>DEMO IDENTITY MATCHED</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center space-x-1.5">
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-700" />
                        <span>UNABLE TO VERIFY IDENTITY</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Claimed: <strong>{result.claimed_org}</strong> ({result.payment_identifier})
                  </p>
                </div>

                {/* Transaction Risk Card */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    2. Behavioral ML Risk Evaluation
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      result.risk_level === "HIGH"
                        ? "bg-rose-100 text-rose-800 border border-rose-300"
                        : result.risk_level === "MEDIUM"
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    }`}>
                      Risk Score: {result.risk_score}/100 ({result.risk_level} RISK)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Amount: <strong>₹{result.amount.toLocaleString("en-IN")}</strong>
                  </p>
                </div>
              </div>

              {/* Hierarchy 3: Signals & Evidence Factors */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                  <Info className="w-4 h-4 text-sky-600" />
                  <span>3. Signals & Evidence Breakdown</span>
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {result.top_risk_factors.map((factor, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 bg-white"
                    >
                      <div className="mt-1 w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800">{factor}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hierarchy 4: Structured Grounded AI Explanation */}
              <div className="p-5 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-2.5">
                <div className="flex items-center space-x-2 text-sky-900">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">4. Grounded AI Risk Assessment</h4>
                </div>
                <p className="text-xs sm:text-sm text-sky-950 leading-relaxed font-normal">
                  {result.ai_summary}
                </p>
              </div>

              {/* Hierarchy 5: Recommended Action */}
              <div className={`p-5 rounded-2xl border space-y-2 ${
                result.risk_level === "HIGH"
                  ? "bg-rose-50/90 border-rose-200 text-rose-950"
                  : result.risk_level === "MEDIUM"
                  ? "bg-amber-50/90 border-amber-200 text-amber-950"
                  : "bg-emerald-50/90 border-emerald-200 text-emerald-950"
              }`}>
                <h4 className="text-xs font-bold uppercase tracking-wider flex items-center space-x-2">
                  <span>5. Recommended Action</span>
                </h4>
                <p className="text-xs sm:text-sm font-bold leading-relaxed">
                  {result.recommended_action}
                </p>
              </div>

              {/* Defensive Disclaimer Alert */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-normal">
                <strong>Important Principle:</strong> {result.disclaimer}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  onClick={() => setIsEvidenceOpen(true)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center space-x-1.5"
                >
                  <Search className="w-3.5 h-3.5 text-slate-500" />
                  <span>Inspect Evidence Signals</span>
                </button>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  {onNavigateToAnalyst && (
                    <button
                      onClick={() => onNavigateToAnalyst(result.transaction_id)}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      Inspect in Analyst Hub
                    </button>
                  )}
                  <button
                    onClick={handleReset}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-300" />
                    <span>Verify Another Payment</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
