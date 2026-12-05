import type { ApproveResult } from "./approve-types";
// Snapshot of a real production run of Contract 1 (Brightstack) in the Stripe test sandbox. Simulated data.
export const SAMPLE_RESULT: ApproveResult | null = {
  "contract_id": "00b7d64b-db29-4f69-ad6a-f5980b960133",
  "filename": "Contract 1 - Brightstack Order Form.pdf",
  "simulated": true,
  "customer": {
    "id": "cus_VkiuTQAVu4hKZO",
    "name": "DKP-Acme Logistics Ltd.",
    "email": "dkp-acme-logistics-ltd-00b7d64b@example.com",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkiuTQAVu4hKZO"
  },
  "subscription": {
    "id": "sub_1UjDT6Sk4Sgd5eKOK3lLXjmc",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjDT6Sk4Sgd5eKOK3lLXjmc",
    "status": "active"
  },
  "objects": [
    {
      "kind": "customer",
      "id": "cus_VkiuTQAVu4hKZO",
      "label": "DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkiuTQAVu4hKZO"
    },
    {
      "kind": "product",
      "id": "prod_VkiuEGCkULh5yk",
      "label": "DKP-Platform fee — Acme Logistics Ltd.",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkiuEGCkULh5yk"
    },
    {
      "kind": "price",
      "id": "price_1UjDT3Sk4Sgd5eKOBvtXQvTi",
      "label": "DKP Platform fee",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjDT3Sk4Sgd5eKOBvtXQvTi"
    },
    {
      "kind": "product",
      "id": "prod_VkiuYeUoVw73NE",
      "label": "DKP-Document overage — Acme Logistics Ltd.",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkiuYeUoVw73NE"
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
      "id": "price_1UjDT4Sk4Sgd5eKOBGo3ZYRH",
      "label": "DKP Document overage per document",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjDT4Sk4Sgd5eKOBGo3ZYRH"
    },
    {
      "kind": "product",
      "id": "prod_VkiuNVtGz58heZ",
      "label": "DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkiuNVtGz58heZ"
    },
    {
      "kind": "price",
      "id": "price_1UjDT5Sk4Sgd5eKO6VnLxMHe",
      "label": "DKP Platform fee step-up",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjDT5Sk4Sgd5eKO6VnLxMHe"
    },
    {
      "kind": "coupon",
      "id": "qNyPhcZB",
      "label": "DKP-First-year discount (15% × 12 mo)",
      "clause_ref": "4.3",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/coupons/qNyPhcZB"
    },
    {
      "kind": "subscription",
      "id": "sub_1UjDT6Sk4Sgd5eKOK3lLXjmc",
      "label": "Subscription for DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjDT6Sk4Sgd5eKOK3lLXjmc"
    },
    {
      "kind": "schedule",
      "id": "sub_sched_1UjDT7Sk4Sgd5eKOtRPq2qT2",
      "label": "Subscription Schedule (2 phases)",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscription_schedules/sub_sched_1UjDT7Sk4Sgd5eKOtRPq2qT2"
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
      "detail": "USD 0.06 per document, billed in arrears via meter dkp_clausebill_document"
    },
    {
      "clause_ref": "4.4",
      "name": "Platform fee step-up",
      "quote": "Price Step-Up. Commencing with the thirteenth (13th) month of the Term, the Platform Fee shall\nincrease to USD $2,400 per month for the remainder of the Term.",
      "how": "Subscription Schedule phase",
      "detail": "USD 2,400/month replaces the base fee from 2028-01-01 (schedule sub_sched_1UjDT7Sk4Sgd5eKOtRPq2qT2)"
    },
    {
      "clause_ref": "2.1",
      "name": "Subscription term",
      "quote": "Term. The initial subscription term is twenty-four (24) months, commencing on January 1, 2027 (the \"Subscription Start Date\") and ending on December 31, 2028.",
      "how": "Subscription metadata",
      "detail": "24 months · Ends December 31, 2028. Up to 25 named users (clause 1.1)."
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
      "detail": "15 days · Net 15; payment by card on file or bank transfer. All fees in USD, exclusive of applicable taxes."
    }
  ],
  "invoice_preview": {
    "currency": "usd",
    "subtotal": 200000,
    "total": 170000,
    "total_discount": 30000,
    "period_start": 1796455996,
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
        "description": "0 × DKP-Document overage — Acme Logistics Ltd. (at $0.06 / month)",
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
    "identifier": "00b7d64b-db29-4f69-ad6a-f5980b960133"
  },
  "created_at": "2026-12-05T07:33:20.194Z"
};
