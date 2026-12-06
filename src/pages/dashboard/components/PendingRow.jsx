import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import { formatDateShort } from '@/utils/format-date';
import { t } from '@/i18n';

export default function PendingRow({ item, yours, loading, onAprobar, onRechazar }) {
    const busy = Boolean(loading);
    const counterparty = item.receiver_name ?? item.receiver_email ?? t('people.otherPerson');
    const creator = yours
        ? t('dashboard.createdBy', {
              name: item.sender_name ?? item.sender_email ?? t('people.otherPerson'),
          })
        : t('dashboard.createdByYou');

    return (
        <li className="py-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <p className="min-w-0 flex-1 font-semibold text-slate-800 dark:text-slate-100 break-words">
                    {item.name}
                </p>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {formatMoney(item.amount, item.currency_type)}
                </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 break-words">
                {creator}
                {item.created_at ? ` · ${formatDateShort(item.created_at)}` : ''}
            </p>
            {yours ? (
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onAprobar}
                        className="cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium disabled:opacity-50"
                    >
                        <Icon
                            name={loading?.kind === 'aprobar' ? 'progress_activity' : 'check'}
                            className={`text-sm ${loading?.kind === 'aprobar' ? 'animate-spin' : ''}`}
                        />
                        {t('compartidos.approve')}
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onRechazar}
                        className="cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium disabled:opacity-50"
                    >
                        <Icon
                            name={loading?.kind === 'rechazar' ? 'progress_activity' : 'close'}
                            className={`text-sm ${loading?.kind === 'rechazar' ? 'animate-spin' : ''}`}
                        />
                        {t('compartidos.reject')}
                    </button>
                </div>
            ) : (
                <p className="flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 break-words">
                    <Icon name="hourglass_top" className="text-sm shrink-0" />
                    {t('dashboard.awaitingResponseFrom', { name: counterparty })}
                </p>
            )}
        </li>
    );
}
