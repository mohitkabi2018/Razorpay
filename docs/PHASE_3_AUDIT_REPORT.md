# RiskPilot — Phase 3: Final ML & Economic Audit Report
**Razorpay AI Buildathon | Track 02: AI Risk Manager**

---

## 1. Executive Audit Summary

This document certifies the final mathematical, empirical, and economic audit of RiskPilot's machine learning engine, threshold selection protocol, confusion matrices, and financial loss calculations.

> **Audit Result**: All evaluation numbers, confusion matrices, and economic loss calculations are 100% mathematically consistent, traceable, and reproducible.

---

## 2. Metrics Pipeline Audit & Traceability

```text
Synthetic Dataset (25,000 samples)
  ↓
Train (70% - 17,500 samples) ───────> Model Fitting Only (No Test / Val Leakage)
  ↓
Validation (15% - 3,750 samples) ───> Threshold Selection (Sweep on Cost Loss: FP=₹350, FN=₹8,500)
  ↓                                   [Selected Threshold = 0.050]
Freeze Model + Selected Threshold
  ↓
Held-Out Test (15% - 3,750 samples) > Evaluated ONCE at Frozen Operating Point
  ↓
Final Metrics Artifact (model_metrics.json)
  ↓
REST API (/api/v1/metrics) ─────────> Analyst UI & Grounded AI Analyst Service
```

### Traceability Verification:
- **Training Set isolation**: $N=17,500$ ($15.4\%$ fraud). Used exclusively for fitting tree splits.
- **Validation Set isolation**: $N=3,750$ ($14.9\%$ fraud). Swept across 37 decision thresholds. Lowest expected loss found at threshold **$0.050$** ($\text{INR } 1,116,650.00$).
- **Held-Out Test Set isolation**: $N=3,750$ ($15.3\%$ fraud, $575$ positive cases). Evaluated strictly once post-freeze.
- **Frontend Traceability**: Frontend metrics load dynamically from the backend `/api/v1/metrics` endpoint without manual hard-coding.

---

## 3. Comprehensive Held-Out Test Evaluation ($N = 3,750$)

### Continuous Probability Metrics (Pre-Thresholding)
- **ROC-AUC**: `0.7741` (77.41%)
- **PR-AUC**: `0.4514` (45.14%)

### Default Reference Threshold ($0.500$) vs Selected Operating Threshold ($0.050$)

```text
FINAL HELD-OUT TEST OPERATING POINT

Dataset:
RiskPilot Probabilistic Synthetic Dataset

Evaluation Set:
Held-Out Test

Sample Count:
3,750

Threshold:
0.050

Precision:
16.91%

Recall:
95.48%

F1:
28.73%

Accuracy:
27.36%

Specificity:
15.02%

False Positive Rate:
84.98%

False Negative Rate:
4.52%

True Negatives:
477

False Positives:
2698

False Negatives:
26

True Positives:
549
```

---

## 4. Mathematical Verification of Confusion Matrix Relationships

### Held-Out Test Set Verification at Operating Threshold ($0.050$):

$$\text{Total Samples} = \text{TN} + \text{FP} + \text{FN} + \text{TP} = 477 + 2698 + 26 + 549 = 3,750 \quad \text{[MATCH: 100\%]}$$

$$\text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}} = \frac{549}{549 + 2698} = \frac{549}{3247} = 0.169079 \approx 16.91\% \quad \text{[MATCH: 100\%]}$$

$$\text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}} = \frac{549}{549 + 26} = \frac{549}{575} = 0.954782 \approx 95.48\% \quad \text{[MATCH: 100\%]}$$

$$\text{F1 Score} = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}} = 2 \times \frac{0.169079 \times 0.954782}{0.169079 + 0.954782} = 0.287284 \approx 28.73\% \quad \text{[MATCH: 100\%]}$$

$$\text{Accuracy} = \frac{\text{TP} + \text{TN}}{N} = \frac{549 + 477}{3750} = \frac{1026}{3750} = 0.2736 \approx 27.36\% \quad \text{[MATCH: 100\%]}$$

$$\text{Specificity} = \frac{\text{TN}}{\text{TN} + \text{FP}} = \frac{477}{477 + 2698} = \frac{477}{3175} = 0.150236 \approx 15.02\% \quad \text{[MATCH: 100\%]}$$

$$\text{FPR} = \frac{\text{FP}}{\text{FP} + \text{TN}} = \frac{2698}{2698 + 477} = \frac{2698}{3175} = 0.849763 \approx 84.98\% \quad \text{[MATCH: 100\%]}$$

$$\text{FNR} = \frac{\text{FN}}{\text{FN} + \text{TP}} = \frac{26}{26 + 549} = \frac{26}{575} = 0.045217 \approx 4.52\% \quad \text{[MATCH: 100\%]}$$

---

## 5. Economic Cost Model & Loss Traceability Audit

### Investigation of the ₹37.22 Lakh Figure:
- **Total Fraud Count in Test Set**: $N_{\text{fraud}} = 575$
- **Assumed Average Scam Loss**: $\text{Cost}_{\text{FN}} = \text{INR } 8,500$
- **Assumed Customer Friction / Review Cost**: $\text{Cost}_{\text{FP}} = \text{INR } 350$

### 1. Unmitigated Baseline (Zero Intervention)
If no defensive verification model exists and all 575 fraud attempts succeed:
$$\text{Loss}_{\text{unmitigated}} = 575 \times 8,500 = \text{INR } 4,887,500.00 \text{ (₹48.88 Lakhs)}$$

### 2. Standard 0.50 Classification Baseline
$$\text{FP}_{0.50} = 106, \quad \text{FN}_{0.50} = 441$$
$$\text{Loss}_{0.50} = (106 \times 350) + (441 \times 8500) = 37,100 + 3,748,500 = \text{INR } 3,785,600.00 \text{ (₹37.86 Lakhs)}$$

### 3. Selected Cost-Optimized Strategy ($0.050$)
$$\text{FP}_{0.050} = 2698, \quad \text{FN}_{0.050} = 26$$
$$\text{Loss}_{0.050} = (2698 \times 350) + (26 \times 8500) = 944,300 + 221,000 = \text{INR } 1,165,300.00 \text{ (₹11.65 Lakhs)}$$

### 4. Mathematical Comparison:
- **Estimated Loss Reduction vs Default 0.50 Baseline**:
  $$\text{Loss}_{0.50} - \text{Loss}_{0.050} = 3,785,600 - 1,165,300 = \text{INR } 2,620,300.00 \text{ (₹26.20 Lakhs)}$$
- **Estimated Loss Reduction vs Unmitigated Baseline**:
  $$\text{Loss}_{\text{unmitigated}} - \text{Loss}_{0.050} = 4,887,500 - 1,165,300 = \text{INR } 3,722,200.00 \text{ (₹37.22 Lakhs)}$$

*Conclusion*: The ₹37.22 Lakhs figure is mathematically exact relative to the unmitigated baseline on the 3,750 test samples. The UI and documentation now transparently present both baselines and explicitly label them as modeling estimates on synthetic evaluation data.

---

## 6. Score Representation & Explainability
- The output of the risk engine is presented as a **Risk Score ($0–100$)** and **Risk Level (`LOW` / `MEDIUM` / `HIGH`)**, not uncalibrated fraud probabilities.
- Feature contributions and top risk factors are derived directly from tree split gain calculations in the fitted model.

---

## 7. Automated Test & Build Execution

- **Backend Pytest Suite**: 10/10 tests passing in 3.55s.
- **Next.js Production Build**: Compiled in 2.9s with 0 errors.
