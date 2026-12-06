import { getIntlLocale } from '@/i18n';

export function monthLabel(month) {
    if (!month) return '';
    const [y, m] = month.split('-').map(Number);
    if (!y || !m) return month;
    return new Intl.DateTimeFormat(getIntlLocale(), { month: 'long', year: 'numeric' }).format(
        new Date(y, m - 1, 1),
    );
}
