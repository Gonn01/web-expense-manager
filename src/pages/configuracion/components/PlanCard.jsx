import { Trans } from 'react-i18next';
import CopyButton from '@/components/CopyButton';
import Icon from '@/components/Icon';
import { t } from '@/i18n';
import { formatDateShort } from '@/utils/format-date';
import { PLAN_PAYMENT_ALIAS, planUsageRows, referralProgress } from '@/utils/plan';

export function PlanCard({ isPaid, bonus = false, limits, usage, referrals }) {
    const rows = planUsageRows(limits, usage);
    const progress = referralProgress(referrals);
    const planName = isPaid ? (bonus ? t('plan.paidByReferrals') : t('plan.paid')) : t('plan.free');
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
                    {planName}
                </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                <Trans
                    i18nKey="plan.currentPlan"
                    values={{ plan: planName }}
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

            {progress && (
                <section
                    aria-label={t('plan.referralsTitle')}
                    className="mt-4 border-t border-black/10 dark:border-white/10 pt-3 grid gap-2"
                >
                    <h3 className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-white">
                        <Icon
                            name="group_add"
                            className="text-base text-emerald-700 dark:text-primary"
                        />
                        {t('plan.referralsTitle')}
                    </h3>
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={progress.total}
                        aria-valuenow={progress.done}
                        aria-label={t('plan.referralsProgress', {
                            done: progress.done,
                            total: progress.total,
                        })}
                        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                    >
                        <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${progress.percent}%` }}
                        />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                        {t('plan.referralsProgress', {
                            done: progress.done,
                            total: progress.total,
                        })}
                    </p>
                    {bonus && progress.bonusUntil && (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-primary">
                            {t('plan.bonusUntil', { date: formatDateShort(progress.bonusUntil) })}
                        </p>
                    )}
                    {progress.bankedMonths > 0 && (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-primary">
                            {t('plan.bankedMonths', { count: progress.bankedMonths })}
                        </p>
                    )}
                </section>
            )}

            {!isPaid && (
                <div className="mt-3 grid gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t('plan.howToUpgrade')}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary/10 px-3 py-2">
                        <div className="min-w-0">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {t('plan.paymentAlias')}
                            </p>
                            <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white break-all">
                                {PLAN_PAYMENT_ALIAS}
                            </p>
                        </div>
                        <CopyButton
                            getText={() => PLAN_PAYMENT_ALIAS}
                            label={t('plan.copyAlias')}
                            title={t('plan.copyAlias')}
                            size="sm"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
