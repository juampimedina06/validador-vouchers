import axios from 'axios';

import { merchantApi } from '../../api/merchantApi';
import type {
  VoucherLookupPayload,
  VoucherPreviewData,
  VoucherRedeemResult,
  VoucherValidationError,
} from '../interfaces/voucher-validator.interface';

interface PreviewApiResponse {
  data: VoucherPreviewData;
}

interface RedeemApiResponse {
  data: VoucherRedeemResult;
}

interface BackendErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: {
      redeemedAt?: string | null;
      expiresAt?: string | null;
      code?: string | null;
    } | null;
  };
  code?: string;
  message?: string;
  details?: {
    redeemedAt?: string | null;
    expiresAt?: string | null;
    code?: string | null;
  } | null;
}

const JWT_LIKE_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/**
 * Clasifica la entrada escaneada o tipeada:
 * - Si es un token JWT firmado (QR), envia `qrToken`.
 * - En caso contrario normaliza espacios y envia `code` alfanumerico.
 */
export function buildVoucherLookupPayload(rawInput: string): VoucherLookupPayload {
  const trimmed = rawInput.trim();
  if (trimmed.length > 40 && JWT_LIKE_PATTERN.test(trimmed)) {
    return { qrToken: trimmed };
  }

  // Soporta QRs que eventualmente contengan JSON `{ "qrToken": "..." }` o `{ "code": "..." }`.
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as { qrToken?: unknown; code?: unknown };
      if (typeof parsed.qrToken === 'string' && parsed.qrToken.trim().length > 10) {
        return { qrToken: parsed.qrToken.trim() };
      }
      if (typeof parsed.code === 'string' && parsed.code.trim().length >= 3) {
        return { code: parsed.code.trim().toUpperCase() };
      }
    } catch {
      // Continua como codigo plano.
    }
  }

  return { code: trimmed.toUpperCase() };
}

export async function previewVoucherAction(
  payload: VoucherLookupPayload,
): Promise<VoucherPreviewData> {
  const { data } = await merchantApi.post<PreviewApiResponse>('/vouchers/preview', payload);
  return data.data;
}

export async function redeemVoucherAction(
  payload: VoucherLookupPayload,
): Promise<VoucherRedeemResult> {
  const { data } = await merchantApi.post<RedeemApiResponse>('/vouchers/redeem', payload);
  return data.data;
}

export function parseVoucherApiError(error: unknown): VoucherValidationError {
  if (!axios.isAxiosError<BackendErrorBody>(error)) {
    return {
      code: 'UNKNOWN_ERROR',
      title: 'Error inesperado',
      message: 'No se pudo procesar el cupon. Intenta nuevamente.',
      redeemedAt: null,
      expiresAt: null,
      voucherCode: null,
    };
  }

  if (!error.response) {
    return {
      code: 'NETWORK_ERROR',
      title: 'Sin conexion',
      message: 'No pudimos comunicarnos con el servidor. Verifica la conexion a internet.',
      redeemedAt: null,
      expiresAt: null,
      voucherCode: null,
    };
  }

  const body = error.response.data;
  const code = body?.error?.code ?? body?.code ?? `HTTP_${error.response.status}`;
  const rawMessage = body?.error?.message ?? body?.message;
  const details = body?.error?.details ?? body?.details ?? null;

  const base = {
    code,
    redeemedAt: details?.redeemedAt ?? null,
    expiresAt: details?.expiresAt ?? null,
    voucherCode: details?.code ?? null,
  };

  switch (code) {
    case 'ALREADY_REDEEMED':
      return {
        ...base,
        title: 'Cupon ya canjeado',
        message: 'Este cupon ya fue utilizado previamente y no puede volver a canjearse.',
      };
    case 'VOUCHER_EXPIRED':
      return {
        ...base,
        title: 'Cupon vencido',
        message: 'La vigencia de este cupon ya expiro.',
      };
    case 'VOUCHER_MERCHANT_MISMATCH':
      return {
        ...base,
        title: 'Comercio incorrecto',
        message: 'Este cupon corresponde a otro comercio adherido.',
      };
    case 'VOUCHER_CANCELLED':
      return {
        ...base,
        title: 'Cupon cancelado',
        message: 'Este cupon fue anulado y no esta habilitado para canje.',
      };
    case 'VOUCHER_NOT_FOUND':
      return {
        ...base,
        title: 'Cupon no encontrado',
        message: 'No existe ningun cupon registrado con ese codigo.',
      };
    case 'VOUCHER_TENANT_MISMATCH':
      return {
        ...base,
        title: 'Cupon invalido',
        message: 'El cupon no pertenece a esta red de beneficios.',
      };
    case 'INVALID_QR_TOKEN':
      return {
        ...base,
        title: 'QR invalido',
        message: 'El codigo QR escaneado no es un cupon valido o esta danado.',
      };
    case 'INVALID_MERCHANT_API_KEY':
    case 'MERCHANT_AUTH_REQUIRED':
      return {
        ...base,
        title: 'Sesion expirada',
        message: 'La clave de acceso del comercio ya no es valida. Volve a iniciar sesion.',
      };
    default:
      return {
        ...base,
        title: 'No se pudo validar',
        message: rawMessage || 'Ocurrio un error al validar el cupon.',
      };
  }
}
