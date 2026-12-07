import { CalendarClock, CheckCircle2, FileText, Loader2, Tag, X } from 'lucide-react';

import type { VoucherPreviewData } from '../../../core/vouchers/interfaces/voucher-validator.interface';
import { formatShortDateAr } from '../../utils/dates';
import { formatDiscountBadge } from '../../utils/discount';

interface VoucherPreviewModalProps {
  preview: VoucherPreviewData;
  isRedeeming: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function VoucherPreviewModal({
  preview,
  isRedeeming,
  onConfirm,
  onCancel,
}: VoucherPreviewModalProps) {
  const { promotion, voucher } = preview;
  const badge = formatDiscountBadge(promotion.discountType, promotion.discountValue);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/80 p-3 backdrop-blur-sm sm:items-center">
      <div className="tb-mineral-surface tb-mineral-surface-gold w-full max-w-md rounded-3xl p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/40 bg-champagne-gold/15 px-3 py-1 text-xs font-bold text-gold-light">
              <Tag className="h-3.5 w-3.5" />
              {badge}
            </span>
            <p className="mt-2 text-xs font-medium uppercase tracking-wider text-ash">
              Pre-confirmacion de canje
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isRedeeming}
            className="rounded-xl border border-charcoal bg-mineral-field p-2 text-ash transition-colors hover:text-platinum disabled:opacity-50"
            aria-label="Cerrar previsualizacion"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-charcoal bg-mineral-field/90 p-4">
          <h3 className="font-display text-lg font-bold leading-snug text-platinum">
            {promotion.title}
          </h3>

          {promotion.description && (
            <p className="mt-1.5 text-xs leading-relaxed text-ash">{promotion.description}</p>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-charcoal/80 pt-3">
            <div>
              <p className="text-[11px] text-ash-muted">Codigo</p>
              <p className="font-mono text-sm font-bold tracking-wider text-gold-light">
                {voucher.code}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] text-ash-muted">
                <CalendarClock className="h-3 w-3" />
                <span>Vence</span>
              </p>
              <p className="text-xs font-semibold text-platinum">
                {formatShortDateAr(voucher.expiresAt)}
              </p>
            </div>
          </div>

          {promotion.maxDiscountAmount && (
            <p className="mt-2.5 text-[11px] text-champagne-gold">
              Tope maximo de reintegro/descuento: $
              {Number(promotion.maxDiscountAmount).toLocaleString('es-AR')}
            </p>
          )}

          {promotion.terms && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-charcoal/70 bg-obsidian/60 p-2.5">
              <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ash-muted" />
              <p className="text-[11px] leading-relaxed text-ash">{promotion.terms}</p>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isRedeeming}
            className="tb-btn-emerald flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-base font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRedeeming ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Canjeando cupon...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                <span>Confirmar canje</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isRedeeming}
            className="w-full rounded-2xl border border-charcoal bg-mineral-field px-4 py-3 text-sm font-semibold text-ash transition-colors hover:text-platinum disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
