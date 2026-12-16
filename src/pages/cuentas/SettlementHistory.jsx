import { useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon';
import Loader from '@/components/Loader';
import DateRangeFilter from '@/components/DateRangeFilter';
import LoadMoreButton from '@/components/LoadMoreButton';
import { useSettlementHistoryUI } from './hooks/use-settlement-history-ui';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';
import SnapshotCard from './components/SnapshotCard';

export default function SettlementHistory() {
    const navigate = useNavigate();
    const history = useSettlementHistoryUI();
    const { snapshots, rangeActive, range, setRange, historyMonths } = history;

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
                {historyMonths !== null && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Icon name="lock" className="text-sm" />
                        {t('plan.historyNotice', { count: historyMonths })}
                    </p>
                )}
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
