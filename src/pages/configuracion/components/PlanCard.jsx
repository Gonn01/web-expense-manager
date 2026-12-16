import { Trans } from 'react-i18next';
import Icon from '@/components/Icon';
import { t } from '@/i18n';
import { planUsageRows } from '@/utils/plan';

export function PlanCard({ isPaid, limits, usage }) {
    const rows = planUsageRows(limits, usage);
    const historyValue = limits
        ? t('plan.historyMonths', { count: limits.history_months })
        : t('plan.historyAll');

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4 bg-white/70 dark:bg-background-dark/70">
            <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-base font-medium text-slate-900 dark:text-white">
                    {t('plan.cardTitle')}
                </h2>
                <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isPaid
                            ? 'bg-primary text-background-dark'
                            : 'bg-primary/10 text-emerald-700 dark:text-primary'
                    }`}
                >
                    <Icon name={isPaid ? 'workspace_premium' : 'redeem'} className="text-sm" />
                    {isPaid ? t('plan.paid') : t('plan.free')}
                </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                <Trans
                    i18nKey="plan.currentPlan"
                    values={{ plan: isPaid ? t('plan.paid') : t('plan.free') }}
                    components={{ strong: <strong className="text-slate-900 dark:text-white" /> }}
                />{' '}
                {isPaid ? t('plan.paidHint') : t('plan.freeHint')}
            </p>

            <dl className="grid gap-1.5 text-sm">
                {rows.map((row) => (
                    <div key={row.labelKey} className="flex items-center justify-between gap-3">
                        <dt className="text-slate-600 dark:text-slate-300">
                            {t(`plan.${row.labelKey}`)}
                        </dt>
                        <dd className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {row.limit === null
                                ? t('plan.unlimited')
                                : t('plan.usage', { used: row.used, limit: row.limit })}
                        </dd>
                    </div>
                ))}
                <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-600 dark:text-slate-300">{t('plan.history')}</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">{historyValue}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-600 dark:text-slate-300">{t('plan.charts')}</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                        {isPaid ? t('plan.chartsPaid') : t('plan.chartsFree')}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-600 dark:text-slate-300">
                        {t('plan.notifications')}
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                        {isPaid ? t('plan.yes') : t('plan.no')}
                    </dd>
                </div>
            </dl>

            {!isPaid && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    {t('plan.howToUpgrade')}
                </p>
            )}
        </div>
    );
}
