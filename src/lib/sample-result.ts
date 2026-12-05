import type { ApproveResult } from "./approve-types";
// Snapshot of a real production run of Contract 1 (Brightstack) in the Stripe test sandbox. Simulated data.
export const SAMPLE_RESULT: ApproveResult | null = {
  "contract_id": "3396d848-8d67-4d27-b7de-1f47869f819d",
  "filename": "Contract 1 - Brightstack Order Form.pdf",
  "simulated": true,
  "customer": {
    "id": "cus_VkhosEdBE0dzvD",
    "name": "DKP-Acme Logistics Ltd.",
    "email": "dkp-acme-logistics-ltd-3396d848@example.com",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkhosEdBE0dzvD"
  },
  "subscription": {
    "id": "sub_1UjCPMSk4Sgd5eKOEvvFmSqo",
    "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjCPMSk4Sgd5eKOEvvFmSqo",
    "status": "active"
  },
  "objects": [
    {
      "kind": "customer",
      "id": "cus_VkhosEdBE0dzvD",
      "label": "DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/customers/cus_VkhosEdBE0dzvD"
    },
    {
      "kind": "product",
      "id": "prod_Vkho01ehoyyR0r",
      "label": "DKP-Platform fee — Acme Logistics Ltd.",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_Vkho01ehoyyR0r"
    },
    {
      "kind": "price",
      "id": "price_1UjCPHSk4Sgd5eKO3gZF569r",
      "label": "DKP Platform fee",
      "clause_ref": "4.1",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjCPHSk4Sgd5eKO3gZF569r"
    },
    {
      "kind": "product",
      "id": "prod_Vkhog6RJbagSfn",
      "label": "DKP-Document overage — Acme Logistics Ltd.",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_Vkhog6RJbagSfn"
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
      "id": "price_1UjCPJSk4Sgd5eKOWDtBaR0W",
      "label": "DKP Document overage per document",
      "clause_ref": "4.2",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjCPJSk4Sgd5eKOWDtBaR0W"
    },
    {
      "kind": "product",
      "id": "prod_VkhovEeogrjzks",
      "label": "DKP-Platform fee step-up — Acme Logistics Ltd.",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/products/prod_VkhovEeogrjzks"
    },
    {
      "kind": "price",
      "id": "price_1UjCPLSk4Sgd5eKODMbGeHwq",
      "label": "DKP Platform fee step-up",
      "clause_ref": "4.4",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/prices/price_1UjCPLSk4Sgd5eKODMbGeHwq"
    },
    {
      "kind": "coupon",
      "id": "SpDPZKwi",
      "label": "DKP-First-year discount (15% × 12 mo)",
      "clause_ref": "4.3",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/coupons/SpDPZKwi"
    },
    {
      "kind": "subscription",
      "id": "sub_1UjCPMSk4Sgd5eKOEvvFmSqo",
      "label": "Subscription for DKP-Acme Logistics Ltd.",
      "url": "https://dashboard.stripe.com/acct_1TvmxsSk4Sgd5eKO/test/subscriptions/sub_1UjCPMSk4Sgd5eKOEvvFmSqo"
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
      "quote": "Each document processed in excess of this allowance shall be charged at USD $0.05 per document, billed monthly in arrears.",
      "how": "Metered subscription item",
      "detail": "USD 0.06 per document, billed in arrears via meter dkp_clausebill_document"
    },
    {
      "clause_ref": "4.4",
      "name": "Platform fee step-up",
      "quote": "Price Step-Up. Commencing with the thirteenth (13th) month of the Term, the Platform Fee shall increase to USD $2,400 per month for the remainder of the Term.",
      "how": "Scheduled step-up (metadata)",
      "detail": "Price price_1UjCPLSk4Sgd5eKODMbGeHwq recorded on the subscription; takes effect 2028-01-01. (Subscription Schedules: next.)"
    },
    {
      "clause_ref": "2.1",
      "name": "Subscription term",
      "quote": "Term. The initial subscription term is twenty-four (24) months, commencing on January 1, 2027 (the \"Subscription Start Date\") and ending on December 31, 2028.",
      "how": "Subscription metadata",
      "detail": "24 months · Initial term ends December 31, 2028. Order Form Effective Date is December 1, 2026."
    },
    {
      "clause_ref": "1.1",
      "name": "Named user limit",
      "quote": "Provider grants Customer access to the Brightstack Document Intelligence Platform (the \"Service\") for use by up to 25 named users.",
      "how": "Subscription metadata",
      "detail": "25 named users · Non-priced usage limit; no per-user fee stated."
    },
    {
      "clause_ref": "4.3",
      "name": "First-year discount",
      "quote": "First-Year Discount. For the first twelve (12) months of the Term, the Platform Fee in Section 4.1 shall be discounted by fifteen percent (15%), resulting in a discounted Platform Fee of USD $1,700 per month.",
      "how": "Coupon",
      "detail": "15% off for 12 months on clause 4.1"
    },
    {
      "clause_ref": "5.1",
      "name": "Payment terms",
      "quote": "Payment Terms. All invoices are payable within fifteen (15) days of the invoice date (Net 15), by the payment card on file or bank transfer.",
      "how": "Invoice due days + metadata",
      "detail": "15 days · Net 15 from invoice date; payment by card on file or bank transfer. All fees in US Dollars and exclusive of applicable taxes."
    }
  ],
  "invoice_preview": {
    "currency": "usd",
    "subtotal": 200000,
    "total": 170000,
    "total_discount": 30000,
    "period_start": 1796451920,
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
        "quote": "Each document processed in excess of this allowance shall be charged at USD $0.05 per document, billed monthly in arrears."
      }
    ]
  },
  "meter_event": {
    "ok": true,
    "identifier": "3396d848-8d67-4d27-b7de-1f47869f819d"
  },
  "created_at": "2026-12-05T06:25:23.150Z"
};
