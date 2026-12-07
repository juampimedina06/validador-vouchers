import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { verifyMerchantApiKeyAction } from '../../core/auth/actions/merchantAuth.actions';
import { parseVoucherApiError } from '../../core/vouchers/actions/voucherValidator.actions';
import { useMerchantAuthStore } from '../store/useMerchantAuthStore';

export function LoginScreen() {
  const setSession = useMerchantAuthStore((state) => state.setSession);

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleaned = apiKey.trim();
    if (!cleaned || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const merchant = await verifyMerchantApiKeyAction(cleaned);
      setSession(cleaned, merchant);
    } catch (error) {
      const parsed = parseVoucherApiError(error);
      setErrorMessage(
        parsed.code === 'INVALID_MERCHANT_API_KEY'
          ? 'La clave ingresada no es valida o el comercio esta inactivo.'
          : parsed.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-obsidian px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-champagne-gold/40 bg-obsidian-card text-champagne-gold shadow-lg">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-platinum">
            Validador de Cupones
          </h1>
          <p className="mt-1 text-xs text-ash">
            Acceso exclusivo para comercios adheridos de Transfer-Black
          </p>
        </div>

        <div className="tb-mineral-surface tb-mineral-surface-gold rounded-3xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="merchant-api-key"
                className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-platinum"
              >
                <KeyRound className="h-3.5 w-3.5 text-champagne-gold" />
                <span>Clave de acceso del comercio (API Key)</span>
              </label>

              <div className="relative">
                <input
                  id="merchant-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="Pega la clave provista por el administrador"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-charcoal bg-mineral-field py-3.5 pl-4 pr-11 font-mono text-sm text-platinum placeholder:font-sans placeholder:text-xs placeholder:text-ash-muted focus:border-champagne-gold focus:outline-none focus:ring-1 focus:ring-champagne-gold/40 disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ash transition-colors hover:text-platinum"
                  aria-label={showKey ? 'Ocultar clave' : 'Mostrar clave'}
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/40 bg-danger-mineral px-3.5 py-2.5 text-xs font-medium text-rose-300">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || apiKey.trim().length < 6}
              className="tb-btn-electrum flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verificando comercio...</span>
                </>
              ) : (
                <span>Ingresar al validador</span>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-ash-muted">
            Tu sesion queda guardada en este navegador para que puedas validar cupones en segundos.
          </p>
        </div>
      </div>
    </div>
  );
}
