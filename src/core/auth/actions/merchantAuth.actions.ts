import { merchantApi } from '../../api/merchantApi';
import type { MerchantMeResponse, MerchantProfile } from '../interfaces/merchant-session.interface';

export async function verifyMerchantApiKeyAction(apiKey: string): Promise<MerchantProfile> {
  const cleanKey = apiKey.trim();
  const response = await merchantApi.get<MerchantMeResponse>('/merchants/me', {
    headers: {
      'X-Merchant-Api-Key': cleanKey,
    },
  });
  return response.data.data;
}
