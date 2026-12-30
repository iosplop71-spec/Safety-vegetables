import { tx, type AppLocale } from './i18n';
import type { PaymentMethod, PaymentStatus } from '../types';

export function paymentLabel(method: PaymentMethod, locale: AppLocale = 'en'): string {
  return method === 'khqr' ? tx(locale, 'payKhqr') : tx(locale, 'payCod');
}

export function paymentStatusLabel(status: PaymentStatus, locale: AppLocale = 'en'): string {
  if (status === 'paid') return tx(locale, 'payPaid');
  if (status === 'failed') return tx(locale, 'payFailed');
  return tx(locale, 'payPending');
}
