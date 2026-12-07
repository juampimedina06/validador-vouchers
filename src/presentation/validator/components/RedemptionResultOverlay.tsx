import { AlertTriangle, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';

import type {
  VoucherPreviewData,
  VoucherRedeemResult,
  VoucherValidationError,
} from '../../../core/vouchers/interfaces/voucher-validator.interface';
import { formatDateTimeAr } from '../../utils/dates';
import { formatDiscountBadge } from '../../utils/discount';

type RedemptionResultOverlayProps =
  | {
      variant: 'success';
      preview: VoucherPreviewData;
      result: VoucherRedeemResult;
      onDismiss: () => void;
    }
  | {
      variant: 'error';
      error: VoucherValidationError;
      onDismiss: () => void;
    };

export function RedemptionResultOverlay(props: RedemptionResultOverlayProps) {
  if (props.variant === 'success') {
    const { preview, result, onDismiss } = props;
    const badge = formatDiscountBadge(
      preview.promotion.discountType,
      preview.promotion.discountValue,
    );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/95 p-5 backdrop-blur-md">
        <div className="w-full max-w-md rounded-3xl border border-emerald-400/40 bg-obsidian-card/95 p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-11 w-11" />
          </div>

          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
            Canje aprobado
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-platinum">
            Cupon canjeado
          </h2>

          <div className="mt-5 rounded-2xl border border-emerald-500/25 bg-emerald-mineral/60 p-4 text-left">
            <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              {badge}
            </span>
            <p className="mt-2 font-display text-base font-bold text-platinum">
              {preview.promotion.title}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-emerald-500/20 pt-2.5 text-xs">
              <span className="text-ash">Codigo</span>
              <span className="font-mono font-bold tracking-wider text-gold-light">
                {result.voucher.code}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-ash">Fecha y hora</span>
              <span className="font-medium text-platinum">
                {formatDateTimeAr(result.voucher.redeemedAt)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="tb-btn-electrum mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-base font-bold"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Escanear siguiente cupon</span>
          </button>
        </div>
      </div>
    );
  }

  const { error, onDismiss } = props;
  const isAlreadyRedeemed = error.code === 'ALREADY_REDEEMED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/95 p-5 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-rose-500/45 bg-obsidian-card/95 p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-rose-500/50 bg-rose-500/20 text-rose-400">
          {isAlreadyRedeemed ? (
            <AlertTriangle className="h-11 w-11" />
          ) : (
            <XCircle className="h-11 w-11" />
          )}
        </div>

        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
          Canje rechazado
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-platinum">{error.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ash">{error.message}</p>

        {isAlreadyRedeemed && (
          <div className="mt-4 rounded-2xl border border-rose-400/40 bg-danger-mineral p-3.5 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-300">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Uso previo registrado</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-platinum">
              {formatDateTimeAr(error.redeemedAt)}
            </p>
            {error.voucherCode && (
              <p className="mt-1 font-mono text-xs text-ash">Codigo: {error.voucherCode}</p>
            )}
          </div>
        )}

        {error.code === 'VOUCHER_EXPIRED' && error.expiresAt && (
          <div className="mt-4 rounded-2xl border border-rose-400/35 bg-danger-mineral p-3.5 text-left">
            <p className="text-xs font-semibold text-rose-300">Fecha de vencimiento</p>
            <p className="mt-1 text-sm font-semibold text-platinum">
              {formatDateTimeAr(error.expiresAt)}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onDismiss}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-600 px-4 py-4 text-base font-bold text-white transition-colors hover:bg-rose-500"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Volver al escaner</span>
        </button>
      </div>
    </div>
  );
}
