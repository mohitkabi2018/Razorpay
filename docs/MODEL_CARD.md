# RiskPilot Model Card

## 1. Model Details
- **Model Name**: RiskPilot Payment Risk Classifier
- **Model Architecture**: Gradient Boosting Classifier (`sklearn.ensemble.GradientBoostingClassifier`)
- **Version**: Phase 3 Hardened & Audited (v1.3.0)
- **Baseline Model**: Logistic Regression with `StandardScaler` (`sklearn.linear_model.LogisticRegression`)
- **Primary Use**: Defensive customer payment-risk evaluation and anomaly detection
- **Output**: Continuous Risk Score ($0 \text{ to } 100$) and Categorical Risk Level (`LOW`, `MEDIUM`, `HIGH`)

---

## 2. Intended Purpose & Defensive Scope
- **Primary Objective**: Provide consumers with transparent, defensive pre-payment verification when contacted by third parties claiming to represent institutions.
- **Defensive Boundary**:
  - Independent of live banking credential validation.
  - Never stores or accepts OTP, UPI PIN, CVV, or passwords.
  - Does not execute or intercept payment rail transfers.
  - Identity verification and transaction risk scoring are explicitly separated.

---

## 3. Training & Evaluation Dataset
- **Dataset Name**: RiskPilot Probabilistic Synthetic Dataset
- **Total Samples**: 25,000 transactions
- **Class Balance**: 15.4% fraud / high-risk prevalence across 3,000 synthetic customer spending cohorts.
- **Methodology**: Probabilistic latent risk utility model with continuous log-normal amount distributions and unobserved stochastic context noise $\epsilon \sim \mathcal{N}(0, 1.35^2)$.
- **Feature Set (14 features)**:
  1. `amount`: Transaction amount in INR.
  2. `amount_deviation`: Historical deviation score (Z-score).
  3. `velocity_1h`: Payment attempts in last 1 hour.
  4. `velocity_24h`: Payment attempts in last 24 hours.
  5. `new_device`: Binary indicator for unobserved hardware/device fingerprint.
  6. `new_payment_destination`: Binary indicator for first-time payee destination.
  7. `hour_of_day`: Diurnal hour of payment initiation (0–23).
  8. `weekend_indicator`: Binary indicator for Saturday/Sunday transactions.
  9. `account_age_days`: Customer account longevity in days.
  10. `prev_failed_attempts`: Consecutive prior payment failure counter.
  11. `is_unverified_merchant`: Binary indicator for recipient absence from demonstration registry.
  12. `vpa_spoof_score`: Continuous brand similarity heuristic score (0.0 to 1.0).
  13. `urgency_language_score`: Text urgency/coercion cue intensity (0.0 to 1.0).
  14. `location_anomaly_score`: IP/geographic anomaly score (0.0 to 1.0).

---

## 4. Data Split & Threshold Protocol

```text
TRAIN (70% - 17,500 samples)
  ↓
Train Gradient Boosting & Logistic Regression

VALIDATION (15% - 3,750 samples)
  ↓
Cost-sensitive search: FP=₹350, FN=₹8,500
Select Operating Threshold = 0.050

FREEZE THRESHOLD

HELD-OUT TEST (15% - 3,750 samples)
  ↓
Evaluate once on unseen test distribution
```

---

## 5. Performance & Operating Points (Held-Out Test Set, $N = 3,750$)

### Continuous Scoring Metrics
- **ROC-AUC**: `0.7741` (77.41%)
- **PR-AUC**: `0.4514` (45.14%)

### Benchmark Comparison

| Model | Operating Threshold | Precision | Recall | F1 Score | Accuracy | ROC-AUC | PR-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression (Baseline)** | 0.500 | 35.38% | 66.09% | 46.09% | 76.88% | 77.64% | 46.14% |
| **Gradient Boosting (Default Ref)** | 0.500 | 55.83% | 23.30% | 32.88% | 85.41% | 77.41% | 45.14% |
| **Gradient Boosting (Cost-Optimized)** | **0.050** | **16.91%** | **95.48%** | **28.73%** | **27.36%** | **77.41%** | **45.14%** |

### Selected Operating Point Table (Threshold = 0.050)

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

## 6. Economic Cost Model & Loss Calculations

### Cost Assumptions
- **False Positive Cost ($\text{Cost}_{\text{FP}}$)**: ₹350 (Customer support, step-up verification friction)
- **False Negative Cost ($\text{Cost}_{\text{FN}}$)**: ₹8,500 (Average customer financial loss from impersonation scam)

### Exact Formulas
$$\text{Expected Loss} = (\text{FP} \times 350) + (\text{FN} \times 8500)$$
$$\text{Unmitigated Loss} = (\text{Total Positives}) \times 8500 = 575 \times 8500 = \text{INR } 4,887,500$$
$$\text{Estimated Loss Reduction vs Unmitigated} = 4,887,500 - 1,165,300 = \text{INR } 3,722,200 \text{ (₹37.22 Lakhs)}$$
$$\text{Estimated Loss Reduction vs 0.50 Baseline} = 3,785,600 - 1,165,300 = \text{INR } 2,620,300 \text{ (₹26.20 Lakhs)}$$

---

## 7. Model Explainability
- Feature contributions and importance are derived directly from tree split gain calculations in the fitted model.
- High-risk factors correspond directly to active model input attributes (VPA spoof score, coercive language indicator, amount deviation, velocity anomalies).

---

## 8. Limitations & Ethical Safeguards
1. **Synthetic Data**: Developed and evaluated on synthetic data modeling Indian payment fraud distributions. Live deployment requires historical telemetry.
2. **Demonstration Registry Scope**: The registry contains controlled demonstration records and does not encompass all live VPAs in India.
3. **Distribution Shift**: Social engineering tactics evolve rapidly. Real-world systems require drift detection and human-in-the-loop analyst review.
4. **Identity vs Transaction Authorization**: Demonstrating registry presence verifies registered identity, not that a specific phone call was authentic.
