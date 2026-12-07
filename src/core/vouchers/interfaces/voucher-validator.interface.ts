export type PromotionDiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_ITEM';

export interface VoucherLookupPayload {
  code?: string;
  qrToken?: string;
}

export interface VoucherPreviewData {
  voucher: {
    id: string;
    code: string;
    status: 'ISSUED';
    issuedAt: string;
    expiresAt: string;
  };
  promotion: {
    id: string;
    title: string;
    description: string | null;
    discountType: PromotionDiscountType;
    discountValue: string;
    maxDiscountAmount: string | null;
    terms: string | null;
  };
  merchant: {
    id: string;
    name: string;
    logoUrl: string | null;
  };
}

export interface VoucherRedeemResult {
  voucher: {
    id: string;
    tenantId: string;
    merchantId: string;
    promotionId: string;
    code: string;
    status: 'REDEEMED';
    issuedAt: string;
    expiresAt: string;
    redeemedAt: string;
  };
  redemptionLog: {
    id: string;
    tenantId: string;
    voucherId: string;
    merchantId: string;
    voucherCodeSnapshot: string;
    outcome: 'SUCCESS';
    redeemedAt: string;
  };
}

export interface VoucherValidationError {
  code: string;
  title: string;
  message: string;
  redeemedAt: string | null;
  expiresAt: string | null;
  voucherCode: string | null;
}
