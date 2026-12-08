import { Link } from 'react-router-dom';
import Icon from '@/components/Icon';
import { formatDateTime } from '@/utils/format-date';
import { t } from '@/i18n';

export default function RemainderBanner({ gasto }) {
    const snapshot = gasto?.remainder_snapshot;
    if (!snapshot) return null;

    return (
        <Link
            to={`/app/settlement/${snapshot.id}`}
            className="flex items-center gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4 text-sm text-sky-800 dark:text-sky-200 hover:bg-sky-500/15 transition-colors"
        >
            <Icon name="price_change" className="shrink-0" />
            <span className="min-w-0 flex-1">
                {t('detalleGasto.remainderOfSession', {
                    date: formatDateTime(snapshot.finished_at),
                })}
            </span>
            <Icon name="chevron_right" className="shrink-0" />
        </Link>
    );
}
