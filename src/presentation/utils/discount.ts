import type { PromotionDiscountType } from '../../core/vouchers/interfaces/voucher-validator.interface';

export function formatDiscountBadge(
  discountType: PromotionDiscountType,
  discountValue: string,
): string {
  const numeric = Number(discountValue);
  if (discountType === 'PERCENTAGE') {
    const label = Number.isFinite(numeric) ? `${numeric}% OFF` : `${discountValue}% OFF`;
    return label;
  }
  if (discountType === 'FIXED_AMOUNT') {
    if (Number.isFinite(numeric)) {
      return `$${numeric.toLocaleString('es-AR', { maximumFractionDigits: 0 })} OFF`;
    }
    return `$${discountValue} OFF`;
  }
  return 'BENEFICIO BONIFICADO';
}
