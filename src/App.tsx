import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { registerMerchantApiBindings } from './core/api/merchantApi';
import { verifyMerchantApiKeyAction } from './core/auth/actions/merchantAuth.actions';
import { useMerchantAuthStore } from './presentation/store/useMerchantAuthStore';
import { LoginScreen } from './presentation/validator/LoginScreen';
import { ValidatorScreen } from './presentation/validator/ValidatorScreen';

export function App() {
  const apiKey = useMerchantAuthStore((state) => state.apiKey);
  const merchant = useMerchantAuthStore((state) => state.merchant);
  const setSession = useMerchantAuthStore((state) => state.setSession);
  const clearSession = useMerchantAuthStore((state) => state.clearSession);
  const isAuthenticated = Boolean(apiKey && merchant);

  useEffect(() => {
    registerMerchantApiBindings({
      getApiKey: () => useMerchantAuthStore.getState().apiKey,
      onUnauthorized: () => useMerchantAuthStore.getState().clearSession(),
    });
  }, []);

  // Refresca el perfil del comercio al abrir la PWA para renovar la logoUrl firmada de S3
  // y detectar si la API Key fue rotada o el comercio desactivado.
  useEffect(() => {
    if (!apiKey) return;
    let active = true;

    verifyMerchantApiKeyAction(apiKey)
      .then((freshMerchant) => {
        if (active) setSession(apiKey, freshMerchant);
      })
      .catch((error: { response?: { status?: number } }) => {
        if (active && (error?.response?.status === 401 || error?.response?.status === 403)) {
          clearSession();
        }
      });

    return () => {
      active = false;
    };
  }, [apiKey, setSession, clearSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />}
        />
        <Route
          path="/"
          element={isAuthenticated ? <ValidatorScreen /> : <Navigate to="/login" replace />}
        />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
