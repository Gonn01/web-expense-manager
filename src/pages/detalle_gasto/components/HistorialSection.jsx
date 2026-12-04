import { useState } from 'react';
import useAuth from '@/store/use-auth-store';
import DateRangeFilter from '@/components/DateRangeFilter';
import LoadMoreButton from '@/components/LoadMoreButton';
import HistorialEvento from './HistorialEvento';
import { t } from '@/i18n';

export default function HistorialSection({
    gasto,
    history,
    range,
    onRangeChange,
    settlementActive = false,
    onRevert,
    onCancelReversion,
}) {
    const [expanded, setExpanded] = useState(true);
    const { user } = useAuth();
    const rangeActive = Boolean(range.from || range.to);

    const renderList = () => {
        if (history.loading) {
            return (
                <p role="status" className="text-sm text-slate-500 dark:text-[#9eb7a8]">
                    {t('common.loadingMore')}
                </p>
            );
        }
        if (history.items.length === 0) {
            return (
                <p className="text-sm text-slate-500 dark:text-[#9eb7a8]">
                    {rangeActive
                        ? t('detalleGasto.noActivityInThatRange')
                        : t('detalleGasto.noActivityRecorded')}
                </p>
            );
        }
        return (
            <div className="flex flex-col gap-2">
                {history.items.map((movement) => (
                    <HistorialEvento
                        key={movement.id}
                        movement={movement}
                        gasto={gasto}
                        number={movement.payment_number ?? undefined}
                        currentUserId={user?.id}
                        settlementActive={settlementActive}
                        onRevert={onRevert}
                        onCancelReversion={onCancelReversion}
                    />
                ))}
                <LoadMoreButton
                    hasMore={history.hasMore}
                    loading={history.loadingMore}
                    onClick={history.loadMore}
                />
            </div>
        );
    };

    return (
        <section className="flex flex-col gap-4">
            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="flex items-center justify-between w-full"
            >
                <h2 className="text-xl font-bold">{t('common.history')}</h2>
                <span
                    className={`material-symbols-outlined text-2xl text-slate-500 dark:text-[#9eb7a8] transition-transform ${expanded ? 'rotate-180' : ''}`}
                >
                    expand_more
                </span>
            </button>

            {expanded && (
                <>
                    <DateRangeFilter from={range.from} to={range.to} onChange={onRangeChange} />
                    {renderList()}
                </>
            )}
        </section>
    );
}
