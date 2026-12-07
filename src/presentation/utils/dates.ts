import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatDateTimeAr(isoString: string | null | undefined): string {
  if (!isoString) return 'Fecha no disponible';
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) return isoString;
  return format(parsed, "dd/MM/yyyy 'a las' HH:mm 'hs'", { locale: es });
}

export function formatShortDateAr(isoString: string | null | undefined): string {
  if (!isoString) return '-';
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) return isoString;
  return format(parsed, 'dd/MM/yyyy HH:mm', { locale: es });
}
