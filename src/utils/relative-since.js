import { t } from '@/i18n';

export function relativeSince(iso) {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return null;
    const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
    if (mins < 1) return t('settlement.since.now');
    if (mins < 60) return t('settlement.since.minutes', { count: mins });
    const hours = Math.round(mins / 60);
    if (hours < 24) return t('settlement.since.hours', { count: hours });
    const days = Math.round(hours / 24);
    return t('settlement.since.days', { count: days });
}
