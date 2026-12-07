import { CheckCircle2, Loader2 } from 'lucide-react';

import { useMerchantAuthStore } from '../store/useMerchantAuthStore';
import { formatShortDateAr } from '../utils/dates';
import { ManualCodeForm } from './components/ManualCodeForm';
import { MerchantHeader } from './components/MerchantHeader';
import { QrScannerPanel } from './components/QrScannerPanel';
import { RedemptionResultOverlay } from './components/RedemptionResultOverlay';
import { VoucherPreviewModal } from './components/VoucherPreviewModal';
import { useVoucherValidation } from './hooks/useVoucherValidation';

export function ValidatorScreen() {
  const merchant = useMerchantAuthStore((state) => state.merchant);
  const clearSession = useMerchantAuthStore((state) => state.clearSession);

  const { phase, recentRedemptions, lookupVoucher, confirmRedeem, reset, isScannerPaused } =
    useVoucherValidation();

  if (!merchant) return null;

  return (
    <div className="min-h-[100dvh] bg-obsidian pb-10">
      <MerchantHeader merchant={merchant} onLogout={clearSession} />

      <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pt-4">
        <QrScannerPanel paused={isScannerPaused} onScan={(text) => void lookupVoucher(text)} />

        <ManualCodeForm
          disabled={isScannerPaused}
          onSubmitCode={(code) => void lookupVoucher(code)}
        />

        {recentRedemptions.length > 0 && (
          <section className="tb-mineral-surface rounded-2xl p-4">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ash">
              Canjes recientes en esta sesion
            </h3>
            <ul className="space-y-2">
              {recentRedemptions.map((item) => (
                <li
                  key={`${item.code}-${item.redeemedAt}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-charcoal/70 bg-mineral-field/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-platinum">
                      {item.promotionTitle}
                    </p>
                    <p className="font-mono text-[11px] text-gold-light">{item.code}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{formatShortDateAr(item.redeemedAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {phase.status === 'loading_preview' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="tb-mineral-surface flex flex-col items-center gap-3 rounded-2xl px-8 py-6">
            <Loader2 className="h-8 w-8 animate-spin text-champagne-gold" />
            <p className="text-sm font-semibold text-platinum">Validando cupon...</p>
          </div>
        </div>
      )}

      {(phase.status === 'preview' || phase.status === 'redeeming') && (
        <VoucherPreviewModal
          preview={phase.preview}
          isRedeeming={phase.status === 'redeeming'}
          onConfirm={() => void confirmRedeem()}
          onCancel={reset}
        />
      )}

      {phase.status === 'success' && (
        <RedemptionResultOverlay
          variant="success"
          preview={phase.preview}
          result={phase.result}
          onDismiss={reset}
        />
      )}

      {phase.status === 'error' && (
        <RedemptionResultOverlay variant="error" error={phase.error} onDismiss={reset} />
      )}
    </div>
  );
}
