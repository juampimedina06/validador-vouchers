import { useCallback, useState } from 'react';

import {
  buildVoucherLookupPayload,
  parseVoucherApiError,
  previewVoucherAction,
  redeemVoucherAction,
} from '../../../core/vouchers/actions/voucherValidator.actions';
import type {
  VoucherLookupPayload,
  VoucherPreviewData,
  VoucherRedeemResult,
  VoucherValidationError,
} from '../../../core/vouchers/interfaces/voucher-validator.interface';

export type ValidationPhase =
  | { status: 'idle' }
  | { status: 'loading_preview'; rawInput: string }
  | { status: 'preview'; payload: VoucherLookupPayload; preview: VoucherPreviewData }
  | { status: 'redeeming'; payload: VoucherLookupPayload; preview: VoucherPreviewData }
  | { status: 'success'; preview: VoucherPreviewData; result: VoucherRedeemResult }
  | { status: 'error'; error: VoucherValidationError };

export interface RecentRedemptionItem {
  code: string;
  promotionTitle: string;
  redeemedAt: string;
}

export function useVoucherValidation() {
  const [phase, setPhase] = useState<ValidationPhase>({ status: 'idle' });
  const [recentRedemptions, setRecentRedemptions] = useState<RecentRedemptionItem[]>([]);

  const lookupVoucher = useCallback(async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const payload = buildVoucherLookupPayload(trimmed);
    setPhase({ status: 'loading_preview', rawInput: trimmed });

    try {
      const preview = await previewVoucherAction(payload);
      setPhase({ status: 'preview', payload, preview });
    } catch (error) {
      setPhase({ status: 'error', error: parseVoucherApiError(error) });
    }
  }, []);

  const confirmRedeem = useCallback(async () => {
    if (phase.status !== 'preview') return;

    const { payload, preview } = phase;
    setPhase({ status: 'redeeming', payload, preview });

    try {
      const result = await redeemVoucherAction(payload);
      setPhase({ status: 'success', preview, result });
      setRecentRedemptions((prev) => [
        {
          code: result.voucher.code,
          promotionTitle: preview.promotion.title,
          redeemedAt: result.voucher.redeemedAt,
        },
        ...prev.slice(0, 4),
      ]);
    } catch (error) {
      setPhase({ status: 'error', error: parseVoucherApiError(error) });
    }
  }, [phase]);

  const reset = useCallback(() => {
    setPhase({ status: 'idle' });
  }, []);

  return {
    phase,
    recentRedemptions,
    lookupVoucher,
    confirmRedeem,
    reset,
    isScannerPaused: phase.status !== 'idle',
  };
}
