import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon';
import Loader from '@/components/Loader';
import DateRangeFilter from '@/components/DateRangeFilter';
import LoadMoreButton from '@/components/LoadMoreButton';
import { formatMoney } from '@/utils/FormatMoney';
import { formatDateTime } from '@/utils/FormatDate';
import { useSettlementHistoryList, monthLabel } from './hooks/use-settlement-history';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';

export default function SettlementHistory() {
    const navigate = useNavigate();
    const [range, setRange] = useState({ from: '', to: '' });
    const history = useSettlementHistoryList(range);
    const { snapshots, rangeActive } = history;

    if (history.loading && !rangeActive) return <Loader />;

    return (
        <div className="flex flex-col flex-1 lg:min-h-0">
            <div className="shrink-0 mb-6">
                <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                    {t('common.settlementHistory')}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                    {t('cuentas.eachTimeYouFinishASettlementWe')}
                </p>
            </div>

            {(snapshots.length > 0 || rangeActive) && (
                <DateRangeFilter
                    from={range.from}
                    to={range.to}
                    onChange={setRange}
                    className="shrink-0 mb-4"
                />
            )}

            {history.loading ? (
                <Loader />
            ) : snapshots.length === 0 && !rangeActive ? (
                <div className="flex flex-col items-center justify-center flex-1 text-center text-slate-500 dark:text-slate-400 gap-2">
                    <Icon name="history" className="text-5xl opacity-40" />
                    <p>{t('cuentas.youHavenTClosedAnySettlementSession')}</p>
                    <p className="text-sm">
                        <Trans
                            i18nKey="settlement.emptyHint"
                            components={{ strong: <span className="font-semibold" /> }}
                        />
                    </p>
                </div>
            ) : snapshots.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 text-center text-slate-500 dark:text-slate-400 gap-2">
                    <Icon name="event_busy" className="text-5xl opacity-40" />
                    <p>{t('cuentas.noClosedSettlementsInThatDateRange')}</p>
                </div>
            ) : (
                <div className="flex flex-col flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1 pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 content-start">
                        {snapshots.map((snap) => (
                            <SnapshotCard
                                key={snap.id}
                                snap={snap}
                                onClick={() => navigate(`/app/settlement/${snap.id}`)}
                            />
                        ))}
                    </div>
                    <LoadMoreButton
                        hasMore={history.hasMore}
                        loading={history.loadingMore}
                        onClick={history.loadMore}
                    />
                </div>
            )}
        </div>
    );
}

function SnapshotCard({ snap, onClick }) {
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
                                {b.egreso > 0 && (
                                    <span className="text-red-400 font-semibold">
                                        −{formatMoney(b.egreso, cur)}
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
