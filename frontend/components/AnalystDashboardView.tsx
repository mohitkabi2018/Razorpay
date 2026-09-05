"use client";

import React, { useState, useEffect } from "react";
import {
  Activity,
  Sliders,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  TrendingDown,
  DollarSign,
  Info,
  CheckSquare,
  XCircle,
  FileText,
  ToggleLeft,
  ToggleRight,
  Cpu,
  BarChart3,
  Database,
  Layers,
  AlertCircle,
  Scale
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from "recharts";
import {
  TransactionItem,
  ModelMetrics,
  ModelThresholdPoint
} from "../lib/types";
import {
  getTransactions,
  getTransactionDetail,
  getModelMetrics,
  calculateDynamicCost,
  submitAnalystFeedback,
  getRiskRules,
  toggleRiskRule
} from "../lib/api";

interface AnalystDashboardViewProps {
  initialTxnId?: string | null;
}

export const AnalystDashboardView: React.FC<AnalystDashboardViewProps> = ({ initialTxnId }) => {
  const [activeTab, setActiveTab] = useState<"investigations" | "model" | "rules">("investigations");
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [selectedTxn, setSelectedTxn] = useState<TransactionItem | null>(null);
  const [filterRisk, setFilterRisk] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [feedbackNotes, setFeedbackNotes] = useState<string>("");

  // Model & Economics state
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [fpCost, setFpCost] = useState<number>(350);
  const [fnCost, setFnCost] = useState<number>(8500);
  const [selectedThreshold, setSelectedThreshold] = useState<number>(0.050);
  const [dynamicCostResult, setDynamicCostResult] = useState<any>(null);

  // Risk Rules state
  const [rules, setRules] = useState<any[]>([]);

  useEffect(() => {
    loadTransactions();
    loadMetrics();
    loadRules();
  }, [filterRisk, filterStatus]);

  useEffect(() => {
    if (initialTxnId) {
      loadSingleTxn(initialTxnId);
    }
  }, [initialTxnId]);

  const loadTransactions = async () => {
    try {
      const data = await getTransactions({
        risk_level: filterRisk || undefined,
        analyst_status: filterStatus || undefined,
        search: searchTerm || undefined,
      });
      setTransactions(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadSingleTxn = async (id: string) => {
    try {
      const data = await getTransactionDetail(id);
      setSelectedTxn(data);
      setActiveTab("investigations");
    } catch (e) {
      console.error(e);
    }
  };

  const loadMetrics = async () => {
    try {
      const data = await getModelMetrics();
      setMetrics(data);
      if (data?.validation_selected_operating_point) {
        setSelectedThreshold(data.validation_selected_operating_point.selected_threshold_on_validation);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadRules = async () => {
    try {
      const data = await getRiskRules();
      setRules(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFeedback = async (decision: string) => {
    if (!selectedTxn) return;
    try {
      await submitAnalystFeedback(selectedTxn.transaction_id, decision, feedbackNotes);
      setFeedbackSuccess(`Decision recorded as '${decision}'`);
      setFeedbackNotes("");
      loadTransactions();
      loadSingleTxn(selectedTxn.transaction_id);
      setTimeout(() => setFeedbackSuccess(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecalculateCost = async (th: number) => {
    setSelectedThreshold(th);
    try {
      const res = await calculateDynamicCost(fpCost, fnCost, th);
      setDynamicCostResult(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRuleToggle = async (ruleId: number) => {
    try {
      await toggleRiskRule(ruleId);
      loadRules();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Risk Analyst Investigation & Model Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Case dossier triage, held-out test evaluation, cost-sensitive threshold selection, and risk policies.
          </p>
        </div>

        {/* Sub-tab Pills */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("investigations")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "investigations" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Investigations ({transactions.length})
          </button>
          <button
            onClick={() => setActiveTab("model")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "model" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Model Performance & Economics
          </button>
          <button
            onClick={() => setActiveTab("rules")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "rules" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Risk Rules ({rules.length})
          </button>
        </div>
      </div>

      {/* TAB 1: INVESTIGATIONS */}
      {activeTab === "investigations" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions List */}
          <div className={`space-y-4 ${selectedTxn ? "lg:col-span-2" : "lg:col-span-3"}`}>
            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by VPA, Claimed Org, or Txn ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadTransactions()}
                  className="w-full bg-transparent focus:outline-none text-slate-900 font-medium"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold"
                >
                  <option value="">All Risk Levels</option>
                  <option value="HIGH">HIGH Risk</option>
                  <option value="MEDIUM">MEDIUM Risk</option>
                  <option value="LOW">LOW Risk</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="CONFIRMED_FRAUD">Confirmed Fraud</option>
                  <option value="CONFIRMED_RISK">Confirmed Risk</option>
                  <option value="FALSE_POSITIVE">False Positive</option>
                  <option value="RESOLVED">Resolved</option>
                </select>

                <button
                  onClick={loadTransactions}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Txn ID</th>
                      <th className="px-4 py-3">Claimed Org</th>
                      <th className="px-4 py-3">Payment Identifier</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Risk Score</th>
                      <th className="px-4 py-3">Identity</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {transactions.map((txn) => (
                      <tr
                        key={txn.id}
                        onClick={() => setSelectedTxn(txn)}
                        className={`hover:bg-sky-50/50 cursor-pointer transition-colors ${
                          selectedTxn?.transaction_id === txn.transaction_id ? "bg-sky-50" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">{txn.transaction_id}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{txn.claimed_org || txn.merchant_name}</td>
                        <td className="px-4 py-3 font-mono text-slate-600">{txn.payment_identifier}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">₹{txn.amount.toLocaleString("en-IN")}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                              txn.risk_score >= 70
                                ? "bg-rose-100 text-rose-800"
                                : txn.risk_score >= 35
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {txn.risk_score}/100
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              txn.verification_status === "VERIFIED"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {txn.verification_status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                            {txn.analyst_status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sky-600 font-bold hover:underline">Review</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Transaction Investigation Drawer */}
          {selectedTxn && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg space-y-5 h-fit sticky top-20">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Case Dossier</span>
                  <h3 className="text-lg font-black text-slate-900">{selectedTxn.transaction_id}</h3>
                </div>
                <button
                  onClick={() => setSelectedTxn(null)}
                  className="text-xs text-slate-400 hover:text-slate-700 font-bold"
                >
                  ✕ Close
                </button>
              </div>

              {/* Score & Badge */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-xs text-slate-500 font-medium block">Behavioral Risk Score</span>
                  <span className="text-2xl font-black text-slate-900">{selectedTxn.risk_score}/100</span>
                </div>
                <div className="text-right">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    selectedTxn.risk_level === "HIGH" ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {selectedTxn.risk_level} RISK
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1">{selectedTxn.recommendation}</span>
                </div>
              </div>

              {/* Signals */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-500 font-medium">Claimed Entity:</span>
                  <span className="font-bold text-slate-900">{selectedTxn.claimed_org || selectedTxn.merchant_name}</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-500 font-medium">Payment Identifier:</span>
                  <span className="font-mono font-bold text-slate-900">{selectedTxn.payment_identifier}</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-500 font-medium">Amount:</span>
                  <span className="font-bold text-slate-900">₹{selectedTxn.amount.toLocaleString("en-IN")}</span>
                </div>
                {selectedTxn.phone_number && (
                  <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-500 font-medium">Contact Phone:</span>
                    <span className="font-semibold text-slate-900">{selectedTxn.phone_number}</span>
                  </div>
                )}
              </div>

              {/* Top Risk Factors */}
              {selectedTxn.top_risk_factors && selectedTxn.top_risk_factors.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Identified Risk Factors</span>
                  <div className="space-y-1">
                    {selectedTxn.top_risk_factors.map((f, i) => (
                      <div key={i} className="text-xs p-2 bg-rose-50 text-rose-900 rounded-lg border border-rose-100 flex items-center space-x-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Note */}
              {selectedTxn.message_received && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <span className="text-slate-500 font-bold block mb-1">Reported Context:</span>
                  <p className="text-slate-700 italic">"{selectedTxn.message_received}"</p>
                </div>
              )}

              {/* Feedback Success Notification */}
              {feedbackSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{feedbackSuccess}</span>
                </div>
              )}

              {/* Analyst Decision Actions */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Record Ground-Truth Disposition</span>
                <input
                  type="text"
                  placeholder="Optional analyst notes / rationale..."
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800 mb-2 focus:ring-1 focus:ring-sky-500 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleFeedback("Confirmed Fraud")}
                    className="py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <AlertOctagon className="w-3.5 h-3.5" />
                    <span>Confirmed Fraud</span>
                  </button>
                  <button
                    onClick={() => handleFeedback("Confirmed Risk")}
                    className="py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Confirmed Risk</span>
                  </button>
                  <button
                    onClick={() => handleFeedback("False Positive")}
                    className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>False Positive</span>
                  </button>
                  <button
                    onClick={() => handleFeedback("Needs Investigation")}
                    className="py-2 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Investigate</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MODEL PERFORMANCE & HELD-OUT TEST EVALUATION */}
      {activeTab === "model" && metrics && (
        <div className="space-y-8">
          {/* Provenance & Protocol Banner */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-slate-900">
              <Database className="w-5 h-5 text-sky-600" />
              <h3 className="font-bold text-sm">Model Data Provenance & Split Protocol</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Dataset</span>
                <span className="font-bold text-slate-900">{metrics.dataset_split.dataset_name}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Data Split</span>
                <span className="font-bold text-slate-900">70% Train (17,500) / 15% Val (3,750) / 15% Test (3,750)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Threshold Protocol</span>
                <span className="font-bold text-emerald-700">Selected on Validation Set (0.050)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Final Evaluation</span>
                <span className="font-bold text-slate-900">Isolated Held-Out Test Set ({metrics.dataset_split.test_samples} N)</span>
              </div>
            </div>
          </div>

          {/* Model Benchmark Comparison Table */}
          {metrics.model_comparison && metrics.model_comparison.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Model Benchmark Comparison (Held-Out Test Set, N = 3,750)</h3>
                  <p className="text-xs text-slate-500">Compares linear baseline vs final gradient boosting architecture across standard and cost-optimized operating points.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Architecture / Operating Point</th>
                      <th className="px-4 py-3">Precision</th>
                      <th className="px-4 py-3">Recall</th>
                      <th className="px-4 py-3">F1 Score</th>
                      <th className="px-4 py-3">PR-AUC</th>
                      <th className="px-4 py-3">ROC-AUC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {metrics.model_comparison.map((m, idx) => (
                      <tr key={idx} className={idx === 2 ? "bg-sky-50/70 font-bold" : ""}>
                        <td className="px-4 py-3 text-slate-900">{m.model}</td>
                        <td className="px-4 py-3 font-mono">{(m.precision * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono">{(m.recall * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono">{(m.f1 * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono">{(m.pr_auc * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono text-emerald-700">{(m.roc_auc * 100).toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Primary Operating Point Table (Selected 0.050 on Held-Out Test) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wider block">Frozen Production Operating Point</span>
                <h3 className="text-base font-extrabold text-slate-900">Held-Out Test Performance Table (Threshold = 0.050)</h3>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200 w-fit">
                Selected from Validation Set
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Precision</span>
                <div className="text-xl font-black text-slate-900 my-0.5">16.91%</div>
                <span className="text-[10px] text-slate-400">TP / (TP+FP)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Recall</span>
                <div className="text-xl font-black text-indigo-700 my-0.5">95.48%</div>
                <span className="text-[10px] text-slate-400">TP / (TP+FN)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">F1 Score</span>
                <div className="text-xl font-black text-slate-900 my-0.5">28.73%</div>
                <span className="text-[10px] text-slate-400">Harmonic Mean</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Accuracy</span>
                <div className="text-xl font-black text-slate-900 my-0.5">27.36%</div>
                <span className="text-[10px] text-slate-400">(TP+TN) / N</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Specificity</span>
                <div className="text-xl font-black text-slate-900 my-0.5">15.02%</div>
                <span className="text-[10px] text-slate-400">TN / (TN+FP)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">FPR</span>
                <div className="text-xl font-black text-rose-600 my-0.5">84.98%</div>
                <span className="text-[10px] text-slate-400">FP / (FP+TN)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">FNR</span>
                <div className="text-xl font-black text-emerald-700 my-0.5">4.52%</div>
                <span className="text-[10px] text-slate-400">FN / (FN+TP)</span>
              </div>
            </div>
          </div>

          {/* Held-Out Confusion Matrix & Economic Cost Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Real Confusion Matrix */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Held-Out Test Confusion Matrix (at 0.050)</h3>
                  <span className="text-xs text-slate-500">TN + FP + FN + TP = 3,750</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 bg-slate-100 rounded">Operating Pt: 0.050</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-xs font-bold text-emerald-800 block uppercase tracking-wider">True Negatives (TN)</span>
                  <div className="text-2xl font-black text-emerald-950 my-1">477</div>
                  <span className="text-[11px] text-emerald-700">Legitimate verified</span>
                </div>

                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200">
                  <span className="text-xs font-bold text-rose-800 block uppercase tracking-wider">False Positives (FP)</span>
                  <div className="text-2xl font-black text-rose-950 my-1">2,698</div>
                  <span className="text-[11px] text-rose-700">Review friction (₹350/ea)</span>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-xs font-bold text-amber-800 block uppercase tracking-wider">False Negatives (FN)</span>
                  <div className="text-2xl font-black text-amber-950 my-1">26</div>
                  <span className="text-[11px] text-amber-700">Missed fraud (₹8,500/ea)</span>
                </div>

                <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200">
                  <span className="text-xs font-bold text-sky-800 block uppercase tracking-wider">True Positives (TP)</span>
                  <div className="text-2xl font-black text-sky-950 my-1">549</div>
                  <span className="text-[11px] text-sky-700">High-risk caught (95.5%)</span>
                </div>
              </div>
            </div>

            {/* Cost-Sensitive Tuning Controls & Economic Comparison */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Cost-Sensitive Economic Model</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                  Active: {selectedThreshold.toFixed(2)}
                </span>
              </div>

              {/* Cost Inputs */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">False Positive Cost (₹)</label>
                  <input
                    type="number"
                    value={fpCost}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 0;
                      setFpCost(v);
                      calculateDynamicCost(v, fnCost, selectedThreshold).then(setDynamicCostResult);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Customer review / friction cost</span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">False Negative Cost (₹)</label>
                  <input
                    type="number"
                    value={fnCost}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 0;
                      setFnCost(v);
                      calculateDynamicCost(fpCost, v, selectedThreshold).then(setDynamicCostResult);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Average fraud/scam loss</span>
                </div>
              </div>

              {/* Threshold Slider */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Threshold Slider: <strong>{selectedThreshold.toFixed(2)}</strong></span>
                  <span className="text-emerald-600">Val-Selected: <strong>0.050</strong></span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.95"
                  step="0.025"
                  value={selectedThreshold}
                  onChange={(e) => handleRecalculateCost(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              {/* Economic Comparison Metrics */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block">Expected Loss (Selected 0.050):</span>
                  <span className="text-lg font-black text-rose-600">
                    ₹11.65 Lakhs
                  </span>
                  <span className="text-[10px] text-slate-400 block">(2698×350 + 26×8500)</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Est. Reduction vs 0.50 Baseline:</span>
                  <span className="text-lg font-black text-emerald-600">
                    ₹26.20 Lakhs
                  </span>
                  <span className="text-[10px] text-slate-400 block">(₹37.86L - ₹11.65L)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cost-Sensitive Threshold Sweep Table (Requirement 11) */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Cost-Sensitive Operating Points Sweep (Held-Out Test Set)</h3>
              <p className="text-xs text-slate-500">Evaluates decision trade-offs across candidate threshold operating points.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Threshold</th>
                    <th className="px-4 py-3">Precision</th>
                    <th className="px-4 py-3">Recall</th>
                    <th className="px-4 py-3">False Positives</th>
                    <th className="px-4 py-3">False Negatives</th>
                    <th className="px-4 py-3">Estimated Loss (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {metrics.threshold_analysis
                    .filter((pt) => [0.05, 0.10, 0.25, 0.50, 0.75].some(t => Math.abs(pt.threshold - t) < 0.01))
                    .map((pt, idx) => (
                      <tr key={idx} className={Math.abs(pt.threshold - 0.05) < 0.01 ? "bg-emerald-50/70 font-bold" : ""}>
                        <td className="px-4 py-3 text-slate-900 font-mono">
                          {pt.threshold.toFixed(3)} {Math.abs(pt.threshold - 0.05) < 0.01 ? "★ (Selected)" : ""}
                        </td>
                        <td className="px-4 py-3 font-mono">{(pt.precision * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono">{(pt.recall * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3 font-mono">{pt.fp.toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono">{pt.fn.toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">₹{pt.expected_loss.toLocaleString("en-IN")}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Model Limitations Section */}
          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-3">
            <div className="flex items-center space-x-2 text-slate-900">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-sm">Model Limitations & Deployment Prerequisites</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
              <div className="space-y-1.5">
                <span className="font-bold text-slate-900 block">• Synthetic Demonstration Data</span>
                <p>
                  Training data was synthetically generated to model payment fraud distributions. Real production deployment requires
                  governed historical transaction telemetry from banks and payment aggregators.
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="font-bold text-slate-900 block">• Demonstration Registry Scope</span>
                <p>
                  The registry is a controlled demonstration reference and does not encompass all commercial VPAs in India.
                  Absence from registry triggers verification warnings rather than definitive fraud accusations.
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="font-bold text-slate-900 block">• Distribution Shift & Recalibration</span>
                <p>
                  Social engineering attack patterns evolve rapidly. Production models require continuous monitoring of drift,
                  daily threshold recalibration, and human-in-the-loop analyst feedback.
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="font-bold text-slate-900 block">• Identity vs Authorization Separation</span>
                <p>
                  Identity verification confirms registered credential existence, but does not guarantee that the specific caller
                  or message was legitimately authorized.
                </p>
              </div>
            </div>
          </div>

          {/* Feature Importance Bar Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Feature Importance (Tree Split Gain)</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.feature_importances} layout="vertical" margin={{ left: 80, right: 20 }}>
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis type="category" dataKey="label" stroke="#94a3b8" fontSize={11} width={180} />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#0284c7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RISK POLICY RULES */}
      {activeTab === "rules" && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Automated Risk Rules Engine</h3>
              <p className="text-xs text-slate-500">Real-time deterministic policy filters layered alongside the ML model.</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {rules.map((r) => (
              <div key={r.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{r.rule_name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      ACTION: {r.action}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{r.description}</p>
                </div>

                <button
                  onClick={() => handleRuleToggle(r.id)}
                  className={`p-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors ${
                    r.is_active
                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {r.is_active ? <ToggleRight className="w-5 h-5 text-emerald-600" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                  <span>{r.is_active ? "Active" : "Disabled"}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
