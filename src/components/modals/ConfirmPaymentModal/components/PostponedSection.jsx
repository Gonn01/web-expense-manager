import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import CurrencyBadge from './CurrencyBadge';
import { t } from '@/i18n';
import IncomeExpenseBadge from './IncomeExpenseBadge';

export default function PostponedSection({ items }) {
    if (!items.length) return null;

    return (
        <div className="flex flex-col gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 p-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300">
                <Icon name="schedule" className="text-base" />
                {t('modals.postponedSectionTitle')}
            </p>
            <p className="text-xs text-sky-700 dark:text-sky-300">
                {t('modals.postponedSectionNote')}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-300">
                {items.map((it) => (
                    <li
                        key={it.id}
                        className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5"
                    >
                        <CurrencyBadge currency={it.currency_type} muted />
                        <IncomeExpenseBadge item={it} />
                        {it.name}
                        <span className="text-xs text-slate-500">
                            ({formatMoney(it.amount_per_quota, it.currency_type)})
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
