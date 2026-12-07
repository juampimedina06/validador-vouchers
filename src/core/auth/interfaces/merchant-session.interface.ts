export interface MerchantProfile {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  category: string | null;
  logoUrl: string | null;
  address: string | null;
  isActive: boolean;
}

export interface MerchantMeResponse {
  data: MerchantProfile;
}
