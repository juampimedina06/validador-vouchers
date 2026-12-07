import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { MerchantProfile } from '../../core/auth/interfaces/merchant-session.interface';

interface MerchantAuthState {
  apiKey: string | null;
  merchant: MerchantProfile | null;
  setSession: (apiKey: string, merchant: MerchantProfile) => void;
  clearSession: () => void;
}

export const useMerchantAuthStore = create<MerchantAuthState>()(
  persist(
    (set) => ({
      apiKey: null,
      merchant: null,
      setSession: (apiKey, merchant) => set({ apiKey, merchant }),
      clearSession: () => set({ apiKey: null, merchant: null }),
    }),
    {
      name: 'tb-validator-merchant-session',
    },
  ),
);
