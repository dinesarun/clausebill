import type { ApproveResult } from "./approve-types";
// Snapshot of a real production run of Contract 1 (Brightstack) in the Stripe test sandbox. Simulated data.
export const SAMPLE_RESULT: ApproveResult | null = {
  "contract_id": "3503431c-0e7b-4f60-815b-409542bb7d27",
  "filename": "Brightstack — SaaS order form.pdf",
  "simulated": true,
  "customer": {
    "id": "cus_Vkjwrhz4XtUO8X",
    "name": "DKP-Acme Logistics Ltd.",
    "email": "dkp-acme-logistics-ltd-3503431c@example.com",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_Vkjwrhz4XtUO8X"
  },
  "subscription": {
    "id": "sub_1UjESSSk4Sgd5eKOoV5U8Pro",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjESSSk4Sgd5eKOoV5U8Pro",
    "status": "active"
  },
  "objects": [
    {
      "kind": "customer",
      "id": "cus_Vkjwrhz4XtUO8X",
      "label": "DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_Vkjwrhz4XtUO8X"
    },
    {
      "kind": "product",
      "id": "prod_VkjwvIOCEZCJzf",
      "label": "DKP-Platform fee — Acme Logistics Ltd.",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkjwvIOCEZCJzf"
    },
    {
      "kind": "price",
      "id": "price_1UjESOSk4Sgd5eKON7WN8nya",
      "label": "DKP Platform fee",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjESOSk4Sgd5eKON7WN8nya"
    },
    {
      "kind": "product",
      "id": "prod_VkjwDAwIaKzqYI",
      "label": "DKP-Document overage — Acme Logistics Ltd.",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkjwDAwIaKzqYI"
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
      "id": "price_1UjESPSk4Sgd5eKOB0nn4GDF",
      "label": "DKP Document overage per document",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjESPSk4Sgd5eKOB0nn4GDF"
    },
    {
      "kind": "product",
      "id": "prod_VkjwRwJ403JYmv",
      "label": "DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkjwRwJ403JYmv"
    },
    {
      "kind": "price",
      "id": "price_1UjESRSk4Sgd5eKO4DOq7Mo5",
      "label": "DKP Platform fee step-up",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjESRSk4Sgd5eKO4DOq7Mo5"
    },
    {
      "kind": "coupon",
      "id": "w8GQbHTa",
      "label": "DKP-First-year discount (15% × 12 mo)",
      "clause_ref": "4.3",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/coupons/w8GQbHTa"
    },
    {
      "kind": "subscription",
      "id": "sub_1UjESSSk4Sgd5eKOoV5U8Pro",
      "label": "Subscription for DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjESSSk4Sgd5eKOoV5U8Pro"
    },
    {
      "kind": "schedule",
      "id": "sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw",
      "label": "Subscription Schedule (2 phases)",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscription_schedules/sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw"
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
      "detail": "USD 2,400/month replaces the base fee from 2028-01-01 (schedule sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw)"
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
      "detail": "15 days · Net 15; payment by card on file or bank transfer. Fees in USD, exclusive of applicable taxes."
    }
  ],
  "invoice_preview": {
    "currency": "usd",
    "subtotal": 200000,
    "total": 170000,
    "total_discount": 30000,
    "period_start": 1796459800,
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
    "identifier": "3503431c-0e7b-4f60-815b-409542bb7d27"
  },
  "stripe_log": [
    {
      "method": "POST",
      "path": "/v1/customers",
      "id": "cus_Vkjwrhz4XtUO8X",
      "what": "Customer DKP-Acme Logistics Ltd.",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-customer",
      "status": "created",
      "ms": 736
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkjwvIOCEZCJzf",
      "what": "Product DKP-Platform fee — Acme Logistics Ltd.",
      "clause": "4.1",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-product-1",
      "status": "created",
      "ms": 1436
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjESOSk4Sgd5eKON7WN8nya",
      "what": "Price DKP Platform fee / month",
      "clause": "4.1",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-price-1",
      "status": "created",
      "ms": 1783
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkjwDAwIaKzqYI",
      "what": "Product DKP-Document overage — Acme Logistics Ltd.",
      "clause": "4.2",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-product-2",
      "status": "created",
      "ms": 2143
    },
    {
      "method": "GET",
      "path": "/v1/billing/meters",
      "id": "mtr_test_61VsaJiHsmtD9fw6A41Sk4Sgd5eKO2XA",
      "what": "Meter dkp_clausebill_document",
      "clause": "4.2",
      "status": "reused",
      "ms": 2804
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjESPSk4Sgd5eKOB0nn4GDF",
      "what": "Price DKP Document overage per document (metered)",
      "clause": "4.2",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-price-2",
      "status": "created",
      "ms": 3151
    },
    {
      "method": "POST",
      "path": "/v1/products",
      "id": "prod_VkjwRwJ403JYmv",
      "what": "Product DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause": "4.4",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-product-4",
      "status": "created",
      "ms": 3879
    },
    {
      "method": "POST",
      "path": "/v1/prices",
      "id": "price_1UjESRSk4Sgd5eKO4DOq7Mo5",
      "what": "Price DKP Platform fee step-up / month",
      "clause": "4.4",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-price-4",
      "status": "created",
      "ms": 4603
    },
    {
      "method": "POST",
      "path": "/v1/coupons",
      "id": "w8GQbHTa",
      "what": "Coupon 15% × 12 months",
      "clause": "4.3",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-coupon-3",
      "status": "created",
      "ms": 4929
    },
    {
      "method": "POST",
      "path": "/v1/subscriptions",
      "id": "sub_1UjESSSk4Sgd5eKOoV5U8Pro",
      "what": "Subscription (2 items, coupon), send_invoice · 15d",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-subscription",
      "status": "created",
      "ms": 6143
    },
    {
      "method": "POST",
      "path": "/v1/subscription_schedules",
      "id": "sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw",
      "what": "Schedule from_subscription",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-schedule",
      "status": "created",
      "ms": 8273
    },
    {
      "method": "POST",
      "path": "/v1/subscription_schedules/sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw",
      "id": "sub_sched_1UjESTSk4Sgd5eKOkmCxcJmw",
      "what": "Phases set: 2 (step-up 4.4)",
      "clause": "4.4",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-schedule-update",
      "status": "created",
      "ms": 8274
    },
    {
      "method": "POST",
      "path": "/v1/billing/meter_events",
      "id": null,
      "what": "contract_activated · value 1 → cus_VkhCWGvdJQfm07",
      "idempotency_key": "dkp-3503431c-0e7b-4f60-815b-409542bb7d27-meter-event",
      "status": "created",
      "ms": 8567
    },
    {
      "method": "POST",
      "path": "/v1/invoices/create_preview",
      "id": null,
      "what": "Upcoming invoice: 2 lines · total 1700.00 usd",
      "status": "created",
      "ms": 9670
    }
  ],
  "created_at": "2026-12-05T08:36:44.649Z"
};
