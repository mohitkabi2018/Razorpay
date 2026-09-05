import datetime
from sqlalchemy.orm import Session
from app.models.models import VerifiedMerchant, Transaction, RiskRule
from app.schemas.schemas import PresetScenario, PaymentVerificationRequest

DEMO_MERCHANTS = [
    {
        "merchant_id": "DEMO-BF-001",
        "legal_name": "Bajaj Finserv (Demo Reference)",
        "category": "Lending & Financial Services",
        "verified_domains": ["bajajfinserv.demo.in", "bajajmarkets.demo.in"],
        "verified_payment_ids": ["bajajfinserv-demo@riskpilot", "bajajpay-demo@riskpilot", "bajajemi-demo@riskpilot"],
        "verified_phone_numbers": ["+91 86980 10101 (Demo Desk)", "+91 20 7157 6403 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-15",
        "status": "ACTIVE",
        "notes": "Demonstration reference for NBFC lending and EMI loan collections."
    },
    {
        "merchant_id": "DEMO-SW-002",
        "legal_name": "Swiggy (Demo Reference)",
        "category": "Food Delivery & Quick Commerce",
        "verified_domains": ["swiggy.demo.in", "instamart.demo.in"],
        "verified_payment_ids": ["swiggy-demo@riskpilot", "swiggystores-demo@riskpilot"],
        "verified_phone_numbers": ["+91 80 6746 6724 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-02-01",
        "status": "ACTIVE",
        "notes": "Demonstration reference for food delivery and quick commerce."
    },
    {
        "merchant_id": "DEMO-ZM-003",
        "legal_name": "Zomato (Demo Reference)",
        "category": "Food Delivery & Dining",
        "verified_domains": ["zomato.demo.in", "blinkit.demo.in"],
        "verified_payment_ids": ["zomato-demo@riskpilot", "blinkit-demo@riskpilot"],
        "verified_phone_numbers": ["+91 11 4050 5050 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-02-01",
        "status": "ACTIVE",
        "notes": "Demonstration reference for dining and food orders."
    },
    {
        "merchant_id": "DEMO-AMZ-004",
        "legal_name": "Amazon India (Demo Reference)",
        "category": "E-Commerce & Digital Payments",
        "verified_domains": ["amazon.demo.in"],
        "verified_payment_ids": ["amazonpay-demo@riskpilot", "amazonin-demo@riskpilot"],
        "verified_phone_numbers": ["+91 1800 3000 9009 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-10",
        "status": "ACTIVE",
        "notes": "Demonstration reference for online marketplace retail."
    },
    {
        "merchant_id": "DEMO-FK-005",
        "legal_name": "Flipkart (Demo Reference)",
        "category": "E-Commerce",
        "verified_domains": ["flipkart.demo.in"],
        "verified_payment_ids": ["flipkart-demo@riskpilot", "flipkartsuper-demo@riskpilot"],
        "verified_phone_numbers": ["+91 1800 202 9898 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-20",
        "status": "ACTIVE",
        "notes": "Demonstration reference for consumer retail platform."
    },
    {
        "merchant_id": "DEMO-TP-006",
        "legal_name": "Tata Power (Demo Reference)",
        "category": "Utilities & Power Distribution",
        "verified_domains": ["tatapower.demo.in"],
        "verified_payment_ids": ["tatapower-demo@riskpilot", "tatapowerdelhi-demo@riskpilot"],
        "verified_phone_numbers": ["+91 1800 209 5161 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-03-01",
        "status": "ACTIVE",
        "notes": "Demonstration reference for electricity utility bill payments."
    },
    {
        "merchant_id": "DEMO-AIR-007",
        "legal_name": "Airtel Payments (Demo Reference)",
        "category": "Telecom & Broadband",
        "verified_domains": ["airtel.demo.in"],
        "verified_payment_ids": ["airtel-demo@riskpilot", "airtelpayments-demo@riskpilot"],
        "verified_phone_numbers": ["+91 121 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-05",
        "status": "ACTIVE",
        "notes": "Demonstration reference for mobile and broadband payments."
    },
    {
        "merchant_id": "DEMO-HDFC-008",
        "legal_name": "HDFC Cards (Demo Reference)",
        "category": "Banking & Credit Cards",
        "verified_domains": ["hdfcbank.demo.in"],
        "verified_payment_ids": ["hdfcemi-demo@riskpilot", "hdfccards-demo@riskpilot"],
        "verified_phone_numbers": ["+91 1800 202 6161 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-01",
        "status": "ACTIVE",
        "notes": "Demonstration reference for credit card repayment channels."
    },
    {
        "merchant_id": "DEMO-RZP-009",
        "legal_name": "Razorpay Payments (Demo Reference)",
        "category": "Payment Gateway & Financial Tech",
        "verified_domains": ["razorpay.demo.in"],
        "verified_payment_ids": ["razorpay-demo@riskpilot", "rzpmerchant-demo@riskpilot"],
        "verified_phone_numbers": ["+91 1800 123 1272 (Demo Desk)"],
        "verification_source": "RiskPilot Demonstration Registry (Controlled Synthetic Reference)",
        "verification_date": "2024-01-01",
        "status": "ACTIVE",
        "notes": "Demonstration reference for payment aggregator gateway checkout."
    }
]

PRESET_SCENARIOS = [
    {
        "id": "scenario_a",
        "title": "Scenario A — Verified Identity in Demo Registry",
        "tagline": "Bajaj Finserv Demo EMI Request",
        "description": "Payment request for Bajaj Finserv with registered demo identifier 'bajajfinserv-demo@riskpilot' and standard EMI amount.",
        "expected_outcome": "VERIFIED IDENTITY + LOW RISK",
        "expected_risk": "LOW (Risk Score: ~10-25)",
        "data": {
            "claimed_org": "Bajaj Finserv",
            "payment_identifier": "bajajfinserv-demo@riskpilot",
            "phone_number": "+91 86980 10101",
            "amount": 8450.0,
            "message_received": "Dear Customer, your EMI for Loan Acc #88219 is due on 28th. Please pay ₹8,450 to avoid overdue charges.",
            "velocity_1h": 1,
            "velocity_24h": 1,
            "new_device": False,
            "new_payment_destination": False,
            "hour_of_day": 14,
            "customer_account_age_days": 480
        }
    },
    {
        "id": "scenario_b",
        "title": "Scenario B — Unregistered Identifier / Brand Spoofing Pattern",
        "tagline": "Unverified Personal VPA Claiming to be NBFC Desk",
        "description": "Caller claims to be Bajaj Finserv EMI recovery, requesting transfer to unregistered handle 'bajaj.recovery.desk99@demo-psp'.",
        "expected_outcome": "UNABLE TO VERIFY IDENTITY + HIGH RISK",
        "expected_risk": "HIGH (Risk Score: ~75-92)",
        "data": {
            "claimed_org": "Bajaj Finserv",
            "payment_identifier": "bajaj.recovery.desk99@demo-psp",
            "phone_number": "+91 98231 44102",
            "amount": 8450.0,
            "message_received": "URGENT NOTICE: Your Bajaj EMI is overdue! Pay immediately to recovery desk bajaj.recovery.desk99@demo-psp within 30 minutes to prevent legal notice and bank freeze.",
            "velocity_1h": 1,
            "velocity_24h": 2,
            "new_device": False,
            "new_payment_destination": True,
            "hour_of_day": 11,
            "customer_account_age_days": 365
        }
    },
    {
        "id": "scenario_c",
        "title": "Scenario C — Verified Identity + High Behavioral Risk",
        "tagline": "Anomalous Midnight Surge from New Device",
        "description": "Registered demo identifier ('swiggy-demo@riskpilot'), but initiated at 2:30 AM from a new unverified device with a 10x sudden amount burst and high velocity.",
        "expected_outcome": "VERIFIED IDENTITY + HIGH TRANSACTION RISK",
        "expected_risk": "MEDIUM/HIGH (Risk Score: ~60-80)",
        "data": {
            "claimed_org": "Swiggy",
            "payment_identifier": "swiggy-demo@riskpilot",
            "phone_number": "+91 80 6746 6724",
            "amount": 28500.0,
            "message_received": "Payment authorization request for bulk party order on Swiggy.",
            "velocity_1h": 5,
            "velocity_24h": 9,
            "new_device": True,
            "new_payment_destination": False,
            "hour_of_day": 2,
            "customer_account_age_days": 120
        }
    },
    {
        "id": "scenario_d",
        "title": "Scenario D — Routine Normal Transaction",
        "tagline": "Routine Everyday Food Order",
        "description": "Routine lunch order payment of ₹480 for Zomato from customer's regular device during daytime.",
        "expected_outcome": "VERIFIED IDENTITY + LOW RISK",
        "expected_risk": "LOW (Risk Score: ~5-15)",
        "data": {
            "claimed_org": "Zomato",
            "payment_identifier": "zomato-demo@riskpilot",
            "phone_number": "+91 11 4050 5050",
            "amount": 480.0,
            "message_received": "Zomato Order #ZM-84912 confirmed. Pay ₹480 via UPI.",
            "velocity_1h": 1,
            "velocity_24h": 2,
            "new_device": False,
            "new_payment_destination": False,
            "hour_of_day": 13,
            "customer_account_age_days": 720
        }
    },
    {
        "id": "scenario_e",
        "title": "Scenario E — Urgent Utility Disconnection Phishing",
        "tagline": "Electricity Bill Threat Phishing",
        "description": "Urgent SMS claiming power supply will be cut off tonight at 9:30 PM unless electricity dues are sent to an unregistered personal address.",
        "expected_outcome": "UNABLE TO VERIFY IDENTITY + HIGH RISK",
        "expected_risk": "HIGH (Risk Score: ~80-95)",
        "data": {
            "claimed_org": "Tata Power",
            "payment_identifier": "power.disconnect.urgent@demo-psp",
            "phone_number": "+91 70441 90234",
            "amount": 4290.0,
            "message_received": "Dear consumer your electricity power will be disconnected tonight at 9:30 PM from electricity office because your previous month bill was not updated. Please immediately pay ₹4,290 to billdesk officer UPI power.disconnect.urgent@demo-psp to avoid blackout.",
            "velocity_1h": 2,
            "velocity_24h": 4,
            "new_device": True,
            "new_payment_destination": True,
            "hour_of_day": 20,
            "customer_account_age_days": 180
        }
    }
]

def seed_initial_data(db: Session):
    # Always refresh Demo Merchants for updated synthetic identifiers
    db.query(VerifiedMerchant).delete()
    for m in DEMO_MERCHANTS:
        merchant_obj = VerifiedMerchant(**m)
        db.add(merchant_obj)
    db.commit()
    print(f"[Seed] Refreshed {len(DEMO_MERCHANTS)} demonstration verified merchants.")

    # Seed Default Risk Rules
    if db.query(RiskRule).count() == 0:
        rules = [
            RiskRule(
                rule_name="RULE_VPA_SPOOF_DETECTION",
                condition_type="VPA_SPOOF",
                threshold_value=0.60,
                action="BLOCK",
                is_active=True,
                description="Flag payment attempts where brand keywords appear in an unregistered personal PSP handle."
            ),
            RiskRule(
                rule_name="RULE_URGENCY_COERCION_FLAG",
                condition_type="URGENCY_LANGUAGE",
                threshold_value=0.75,
                action="FLAG_FOR_REVIEW",
                is_active=True,
                description="Flag transactions containing coercive urgency cues (disconnection, arrest, freeze) for manual review."
            ),
            RiskRule(
                rule_name="RULE_BURST_VELOCITY_LIMIT",
                condition_type="VELOCITY",
                threshold_value=4.0,
                action="STEP_UP_AUTH",
                is_active=True,
                description="Trigger step-up verification if > 4 transactions are initiated within 1 hour."
            ),
            RiskRule(
                rule_name="RULE_MIDNIGHT_HIGH_TICKET_ANOMALY",
                condition_type="NIGHT_ANOMALY",
                threshold_value=25000.0,
                action="FLAG_FOR_REVIEW",
                is_active=True,
                description="Flag transfers > ₹25,000 executed between 11:00 PM and 5:00 AM from new devices."
            ),
        ]
        for r in rules:
            db.add(r)
        db.commit()
        print("[Seed] Seeded default risk rules.")

    # Seed Realistic Transactions for Merchant & Analyst dashboards
    if db.query(Transaction).count() == 0:
        seed_txns = [
            {
                "transaction_id": "TXN_982101",
                "customer_id": "CUST_44901",
                "merchant_name": "Bajaj Finserv (Demo Reference)",
                "claimed_org": "Bajaj Finserv",
                "payment_identifier": "bajaj.recovery.desk99@demo-psp",
                "phone_number": "+91 98231 44102",
                "amount": 8450.0,
                "message_received": "URGENT: Bajaj Finserv EMI overdue. Pay ₹8450 now to avoid legal action.",
                "risk_score": 88.5,
                "risk_level": "HIGH",
                "recommendation": "DO NOT PAY YET",
                "verification_status": "UNABLE TO VERIFY",
                "top_risk_factors": ["Payment identifier not found in RiskPilot demonstration registry", "Brand keyword detected on unverified personal handle", "High-pressure urgency wording detected"],
                "signals": {"exact_vpa_match": False, "vpa_spoof_score": 0.90, "new_device": True},
                "ai_summary": "HIGH RISK: The identifier 'bajaj.recovery.desk99@demo-psp' was not found in the demonstration registry for Bajaj Finserv. Coercive urgency cues and brand keyword spoofing patterns were detected.",
                "analyst_status": "CONFIRMED_FRAUD",
                "analyst_notes": "Social engineering recovery impersonation pattern.",
                "created_at": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=45)
            },
            {
                "transaction_id": "TXN_982102",
                "customer_id": "CUST_11029",
                "merchant_name": "Bajaj Finserv (Demo Reference)",
                "claimed_org": "Bajaj Finserv",
                "payment_identifier": "bajajfinserv-demo@riskpilot",
                "phone_number": "+91 86980 10101",
                "amount": 8450.0,
                "message_received": "Dear Customer, your EMI is scheduled for repayment.",
                "risk_score": 14.0,
                "risk_level": "LOW",
                "recommendation": "LOW RISK",
                "verification_status": "VERIFIED",
                "top_risk_factors": ["Payment identifier matched against demonstration registry"],
                "signals": {"exact_vpa_match": True, "vpa_spoof_score": 0.0, "new_device": False},
                "ai_summary": "VERIFIED: Identifier matches RiskPilot demonstration record for Bajaj Finserv. No behavioral risk anomalies detected.",
                "analyst_status": "RESOLVED",
                "analyst_notes": "Routine scheduled repayment.",
                "created_at": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=2)
            },
            {
                "transaction_id": "TXN_982103",
                "customer_id": "CUST_66312",
                "merchant_name": "Tata Power (Demo Reference)",
                "claimed_org": "Tata Power",
                "payment_identifier": "power.disconnect.urgent@demo-psp",
                "phone_number": "+91 70441 90234",
                "amount": 4290.0,
                "message_received": "Power disconnect notice tonight 9:30 PM. Pay bill ₹4,290 immediately.",
                "risk_score": 91.2,
                "risk_level": "HIGH",
                "recommendation": "DO NOT PAY YET",
                "verification_status": "UNABLE TO VERIFY",
                "top_risk_factors": ["Unregistered utility payment address", "Urgent disconnection threat cues", "Brand spoofing indicator"],
                "signals": {"exact_vpa_match": False, "vpa_spoof_score": 0.95, "urgency": True},
                "ai_summary": "HIGH RISK: Utility disconnection phishing pattern. Recipient is not registered in RiskPilot demonstration registry.",
                "analyst_status": "CONFIRMED_RISK",
                "analyst_notes": "Coercive SMS phishing campaign.",
                "created_at": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3, minutes=15)
            },
            {
                "transaction_id": "TXN_982104",
                "customer_id": "CUST_33091",
                "merchant_name": "Swiggy (Demo Reference)",
                "claimed_org": "Swiggy",
                "payment_identifier": "swiggy-demo@riskpilot",
                "phone_number": "+91 80 6746 6724",
                "amount": 28500.0,
                "message_received": "Swiggy bulk catering authorization.",
                "risk_score": 72.0,
                "risk_level": "HIGH",
                "recommendation": "VERIFY BEFORE PAYING",
                "verification_status": "SUSPICIOUS",
                "top_risk_factors": ["Amount significantly exceeds customer historical baseline", "Unrecognized device login at 2:30 AM", "Elevated short-term velocity"],
                "signals": {"exact_vpa_match": True, "amount_anomaly": True, "hour_of_day": 2},
                "ai_summary": "ANOMALY: Identifier matches demonstration registry, but anomalous midnight amount and new device indicate possible account takeover.",
                "analyst_status": "NEEDS_INVESTIGATION",
                "analyst_notes": "Awaiting customer callback confirmation.",
                "created_at": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)
            },
            {
                "transaction_id": "TXN_982105",
                "customer_id": "CUST_77192",
                "merchant_name": "Zomato (Demo Reference)",
                "claimed_org": "Zomato",
                "payment_identifier": "zomato-demo@riskpilot",
                "phone_number": "+91 11 4050 5050",
                "amount": 480.0,
                "message_received": "Zomato lunch order payment.",
                "risk_score": 8.5,
                "risk_level": "LOW",
                "recommendation": "LOW RISK",
                "verification_status": "VERIFIED",
                "top_risk_factors": ["Payment identifier matched against demonstration registry"],
                "signals": {"exact_vpa_match": True, "vpa_spoof_score": 0.0},
                "ai_summary": "VERIFIED: Identifier matched in demonstration registry. Expected amount and device behavior.",
                "analyst_status": "RESOLVED",
                "analyst_notes": None,
                "created_at": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=6)
            }
        ]
        for t in seed_txns:
            txn_obj = Transaction(**t)
            db.add(txn_obj)
        db.commit()
        print(f"[Seed] Seeded {len(seed_txns)} realistic demonstration transactions.")
