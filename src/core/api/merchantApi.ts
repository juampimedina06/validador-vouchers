import axios from 'axios';

export const MERCHANT_API_KEY_HEADER = 'X-Merchant-Api-Key';

const DEFAULT_API_URL = 'http://localhost:3000/api/v1';

let apiKeyGetter: (() => string | null) | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function registerMerchantApiBindings(bindings: {
  getApiKey: () => string | null;
  onUnauthorized: () => void;
}) {
  apiKeyGetter = bindings.getApiKey;
  unauthorizedHandler = bindings.onUnauthorized;
}

export const merchantApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || DEFAULT_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

merchantApi.interceptors.request.use((config) => {
  const hasExplicitKey = Boolean(config.headers?.[MERCHANT_API_KEY_HEADER]);
  if (!hasExplicitKey && apiKeyGetter) {
    const storedKey = apiKeyGetter();
    if (storedKey) {
      config.headers[MERCHANT_API_KEY_HEADER] = storedKey;
    }
  }
  return config;
});

merchantApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const isLoginProbe = Boolean(error?.config?.headers?.['X-Skip-Auth-Reset']);
    if (status === 401 && !isLoginProbe && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);
