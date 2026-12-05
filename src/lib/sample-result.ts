import type { ApproveResult } from "./approve-types";
// Snapshot of a real production run of Contract 1 (Brightstack) in the Stripe test sandbox. Simulated data.
export const SAMPLE_RESULT: ApproveResult | null = {
  "contract_id": "42f654bd-c941-40e9-9e70-72c045e00b36",
  "filename": "Brightstack — SaaS order form.pdf",
  "simulated": true,
  "customer": {
    "id": "cus_VkkGROudxNIBCR",
    "name": "DKP-Acme Logistics Ltd.",
    "email": "dkp-acme-logistics-ltd-42f654bd@example.com",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkkGROudxNIBCR"
  },
  "subscription": {
    "id": "sub_1UjEm3Sk4Sgd5eKO5HqdfBes",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjEm3Sk4Sgd5eKO5HqdfBes",
    "status": "active"
  },
  "objects": [
    {
      "kind": "customer",
      "id": "cus_VkkGROudxNIBCR",
      "label": "DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkkGROudxNIBCR"
    },
    {
      "kind": "product",
      "id": "prod_VkkG9omwCNFnPX",
      "label": "DKP-Platform fee — Acme Logistics Ltd.",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkkG9omwCNFnPX"
    },
    {
      "kind": "price",
      "id": "price_1UjEm0Sk4Sgd5eKO9TgvusLR",
      "label": "DKP Platform fee",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjEm0Sk4Sgd5eKO9TgvusLR"
    },
    {
      "kind": "product",
      "id": "prod_VkkGgon6ZRYOfc",
      "label": "DKP-Document overage — Acme Logistics Ltd.",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkkGgon6ZRYOfc"
    },
    {
      "kind": "meter",
      "id": "mtr_test_61VsaJiHsmtD9fw6A41Sk4Sgd5eKO2XA",
      "label": "Meter dkp_clausebill_document",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/meters/mtr_test_61VsaJiHsmtD9fw6A41Sk4Sgd5eKO2XA"
    },
    {
      "kind": "price",
      "id": "price_1UjEm1Sk4Sgd5eKOUNQTJRtG",
      "label": "DKP Document overage per document",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjEm1Sk4Sgd5eKOUNQTJRtG"
    },
    {
      "kind": "product",
      "id": "prod_VkkGSujFVfuPZE",
      "label": "DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkkGSujFVfuPZE"
    },
    {
      "kind": "price",
      "id": "price_1UjEm2Sk4Sgd5eKOlg6cAZdY",
      "label": "DKP Platform fee step-up",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjEm2Sk4Sgd5eKOlg6cAZdY"
    },
    {
      "kind": "coupon",
      "id": "jJwmqSfV",
      "label": "DKP-First-year discount (15% × 12 mo)",
      "clause_ref": "4.3",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/coupons/jJwmqSfV"
    },
    {
      "kind": "subscription",
      "id": "sub_1UjEm3Sk4Sgd5eKO5HqdfBes",
      "label": "Subscription for DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjEm3Sk4Sgd5eKO5HqdfBes"
    },
    {
      "kind": "schedule",
      "id": "sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC",
      "label": "Subscription Schedule (2 phases)",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscription_schedules/sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC"
    }
  ],
  "applied": [
    {
      "clause_ref": "4.1",
      "name": "Platform fee",
      "quote": "Platform Fee. Customer shall pay a platform fee of USD $2,000 per month, billed monthly in advance from the Subscription Start Date.",
      "how": "Subscription item",
      "detail": "USD 2,000 per month"
    },
    {
      "clause_ref": "4.2",
      "name": "Document overage",
      "quote": "Each document processed in excess of this allowance shall be charged at USD $0.05 per document, billed\nmonthly in arrears.",
      "how": "Metered subscription item",
      "detail": "USD 0.05 per document, billed in arrears via meter dkp_clausebill_document"
    },
    {
      "clause_ref": "4.4",
      "name": "Platform fee step-up",
      "quote": "Price Step-Up. Commencing with the thirteenth (13th) month of the Term, the Platform Fee shall\nincrease to USD $2,400 per month for the remainder of the Term.",
      "how": "Subscription Schedule phase",
      "detail": "USD 2,400/month replaces the base fee from 2028-01-01 (schedule sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC)"
    },
    {
      "clause_ref": "2.1",
      "name": "Subscription term",
      "quote": "Term. The initial subscription term is twenty-four (24) months, commencing on January 1, 2027 (the \"Subscription Start Date\") and ending on December 31, 2028.",
      "how": "Subscription metadata",
      "detail": "24 months · Ends December 31, 2028. Service for up to 25 named users (clause 1.1)."
    },
    {
      "clause_ref": "4.3",
      "name": "First-year discount",
      "quote": "First-Year Discount. For the first twelve (12) months of the Term, the Platform Fee in Section 4.1 shall\nbe discounted by fifteen percent (15%), resulting in a discounted Platform Fee of USD $1,700 per month.",
      "how": "Coupon",
      "detail": "15% off for 12 months on clause 4.1"
    },
    {
      "clause_ref": "5.1",
      "name": "Payment terms",
      "quote": "Payment Terms. All invoices are payable within fifteen (15) days of the invoice date (Net 15), by the\npayment card on file or bank transfer.",
      "how": "Invoice due days + metadata",
      "detail": "15 days · Net 15. Payable by card on file or bank transfer. Fees in USD, exclusive of applicable taxes."
    }
  ],
  "invoice_preview": {
    "currency": "usd",
    "subtotal": 200000,
    "total": 170000,
    "total_discount": 30000,
    "period_start": 1796461014,
    "period_end": 1798761600,
    "lines": [
      {
        "description": "1 × DKP-Platform fee — Acme Logistics Ltd. (at $2,000.00 / month)",
        "amount": 200000,
        "currency": "usd",
        "quantity": 1,
        "clause_ref": "4.1",
        "term_name": "Platform fee",
        "quote": "Platform Fee. Customer shall pay a platform fee of USD $2,000 per month, billed monthly in advance from the Subscription Start Date."
      },
      {
        "description": "0 × DKP-Document overage — Acme Logistics Ltd. (at $0.05 / month)",
        "amount": 0,
        "currency": "usd",
        "quantity": 0,
        "clause_ref": "4.2",
        "term_name": "Document overage",
        "quote": "Each document processed in excess of this allowance shall be charged at USD $0.05 per document, billed\nmonthly in arrears."
      }
    ]
  },
  "meter_event": {
    "ok": true,
    "identifier": "42f654bd-c941-40e9-9e70-72c045e00b36"
  },
  "stripe_log": [
    {
      "method": "POST",
      "path": "/v1/customers",
      "id": "cus_VkkGROudxNIBCR",
      "what": "Customer DKP-Acme Logistics Ltd.",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-customer",
      "status": "created",
      "ms": 789
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkkG9omwCNFnPX",
      "what": "Product DKP-Platform fee — Acme Logistics Ltd.",
      "clause": "4.1",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-product-1",
      "status": "created",
      "ms": 1126
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjEm0Sk4Sgd5eKO9TgvusLR",
      "what": "Price DKP Platform fee / month",
      "clause": "4.1",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-price-1",
      "status": "created",
      "ms": 1491
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkkGgon6ZRYOfc",
      "what": "Product DKP-Document overage — Acme Logistics Ltd.",
      "clause": "4.2",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-product-2",
      "status": "created",
      "ms": 1851
    },
    {
      "method": "GET",
      "path": "/v1/billing/meters",
      "id": "mtr_test_61VsaJiHsmtD9fw6A41Sk4Sgd5eKO2XA",
      "what": "Meter dkp_clausebill_document",
      "clause": "4.2",
      "status": "reused",
      "ms": 2098
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjEm1Sk4Sgd5eKOUNQTJRtG",
      "what": "Price DKP Document overage per document (metered)",
      "clause": "4.2",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-price-2",
      "status": "created",
      "ms": 2415
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkkGSujFVfuPZE",
      "what": "Product DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause": "4.4",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-product-4",
      "status": "created",
      "ms": 2735
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjEm2Sk4Sgd5eKOlg6cAZdY",
      "what": "Price DKP Platform fee step-up / month",
      "clause": "4.4",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-price-4",
      "status": "created",
      "ms": 3057
    },
    {
      "method": "POST",
      "path": "/v1/coupons",
      "id": "jJwmqSfV",
      "what": "Coupon 15% × 12 months",
      "clause": "4.3",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-coupon-3",
      "status": "created",
      "ms": 3407
    },
    {
      "method": "POST",
      "path": "/v1/subscriptions",
      "id": "sub_1UjEm3Sk4Sgd5eKO5HqdfBes",
      "what": "Subscription (2 items, coupon), send_invoice · 15d",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-subscription",
      "status": "created",
      "ms": 4590
    },
    {
      "method": "POST",
      "path": "/v1/subscription_schedules",
      "id": "sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC",
      "what": "Schedule from_subscription",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-schedule",
      "status": "created",
      "ms": 6356
    },
    {
      "method": "POST",
      "path": "/v1/subscription_schedules/sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC",
      "id": "sub_sched_1UjEm4Sk4Sgd5eKObyMeZnpC",
      "what": "Phases set: 2 (step-up 4.4)",
      "clause": "4.4",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-schedule-update",
      "status": "created",
      "ms": 6356
    },
    {
      "method": "POST",
      "path": "/v1/billing/meter_events",
      "id": null,
      "what": "contract_activated · value 1 → cus_VkhCWGvdJQfm07",
      "idempotency_key": "dkp-42f654bd-c941-40e9-9e70-72c045e00b36-meter-event",
      "status": "created",
      "ms": 6678
    },
    {
      "method": "POST",
      "path": "/v1/invoices/create_preview",
      "id": null,
      "what": "Upcoming invoice: 2 lines · total 1700.00 usd",
      "status": "created",
      "ms": 7469
    }
  ],
  "created_at": "2026-12-05T08:56:58.794Z"
};
