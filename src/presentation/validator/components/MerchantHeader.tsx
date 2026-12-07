import { LogOut, Store } from 'lucide-react';
import { useEffect, useState } from 'react';

import type { MerchantProfile } from '../../../core/auth/interfaces/merchant-session.interface';

interface MerchantHeaderProps {
  merchant: MerchantProfile;
  onLogout: () => void;
}

export function MerchantHeader({ merchant, onLogout }: MerchantHeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [merchant.logoUrl]);

  return (
    <header className="sticky top-0 z-20 border-b border-charcoal/80 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {merchant.logoUrl && !logoFailed ? (
            <img
              src={merchant.logoUrl}
              alt={merchant.name}
              onError={() => setLogoFailed(true)}
              className="h-10 w-10 shrink-0 rounded-xl border border-champagne-gold/30 bg-obsidian-card object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-champagne-gold/35 bg-obsidian-card text-champagne-gold">
              <Store className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-platinum">
              {merchant.name}
            </p>
            <p className="truncate text-xs text-ash">
              {merchant.category || 'Validador de cupones'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-charcoal bg-obsidian-card px-3 py-2 text-xs font-medium text-ash transition-colors hover:border-champagne-gold/40 hover:text-platinum"
          title="Cerrar sesion del comercio"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}
