import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import { formatDateTime } from '@/utils/format-date';
import { monthLabel } from '../utils/month-label';
import { paidOutOf, remainderOf } from '../utils/snapshot-totals';
import { t } from '@/i18n';

export default function SnapshotCard({ snap, onClick }) {
    const totals = snap.totals ?? {};
    const byCurrency = totals.byCurrency ?? {};
    const currencies = Object.keys(byCurrency);

    return (
        <button
            type="button"
            onClick={onClick}
            className="text-left rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/3 shadow-sm p-4 hover:shadow-lg hover:border-primary/40 transition-all cursor-pointer flex flex-col gap-3"
        >
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white capitalize">
                        {monthLabel(snap.month)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t('settlement.dateRange', {
                            from: formatDateTime(snap.started_at),
                            to: formatDateTime(snap.finished_at),
                        })}
                    </p>
                </div>
                <Icon name="chevron_right" className="text-slate-400 shrink-0" />
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                    {t('settlement.expenses', { count: totals.items ?? 0 })}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                    {t('settlement.entities', { count: totals.entities ?? 0 })}
                </span>
                {snap.pending_count > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">
                        <Icon name="hourglass_empty" className="text-xs" />
                        {t('settlement.unconfirmed', { count: snap.pending_count })}
                    </span>
                )}
            </div>

            <div className="flex flex-col gap-1">
                {currencies.length === 0 && (
                    <span className="text-xs text-slate-400">{t('cuentas.noMovements')}</span>
                )}
                {currencies.map((cur) => {
                    const b = byCurrency[cur];
                    return (
                        <div
                            key={cur}
                            className="flex flex-wrap items-center justify-between gap-x-3 text-sm"
                        >
                            <span className="font-semibold text-slate-500 dark:text-slate-400">
                                {cur}
                            </span>
                            <span className="flex flex-wrap justify-end gap-x-3">
                                {paidOutOf(b) > 0 && (
                                    <span className="text-red-400 font-semibold">
                                        −{formatMoney(paidOutOf(b), cur)}
                                    </span>
                                )}
                                {remainderOf(b) > 0 && (
                                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                        {t('cuentas.remainderShort', {
                                            amount: formatMoney(remainderOf(b), cur),
                                        })}
                                    </span>
                                )}
                                {b.ingreso > 0 && (
                                    <span className="text-emerald-500 font-semibold">
                                        +{formatMoney(b.ingreso, cur)}
                                    </span>
                                )}
                            </span>
                        </div>
                    );
                })}
            </div>
        </button>
    );
}
