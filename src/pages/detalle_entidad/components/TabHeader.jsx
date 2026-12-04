import { t as translate } from '@/i18n';

export function TabHeader({ tab, setTab, pendingCount = 0, matchCounts = null }) {
    const tabs = ['activos', 'finalizados'];
    if (pendingCount > 0) tabs.push('pendientes');
    tabs.push('pausados');
    tabs.push('eliminados');
    tabs.push('log');

    const labelFor = (t) =>
        t === 'activos'
            ? translate('detalleEntidad.activeExpenses')
            : t === 'finalizados'
              ? translate('detalleEntidad.finishedExpenses')
              : t === 'fijos'
                ? translate('detalleEntidad.fixedExpenses')
                : t === 'pendientes'
                  ? translate('detalleEntidad.pending')
                  : t === 'pausados'
                    ? translate('detalleEntidad.paused')
                    : t === 'eliminados'
                      ? translate('detalleEntidad.deleted')
                      : translate('common.history');

    return (
        <div className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 mb-4 -mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex gap-5 sm:gap-6 w-max">
                {tabs.map((t) => (
                    <button
                        key={t}
                        className={`pb-3 pt-2 text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                            tab === t
                                ? 'text-primary font-bold border-b-2 border-b-primary'
                                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 cursor-pointer dark:hover:text-zinc-200 border-b-2 border-b-transparent'
                        }`}
                        onClick={() => setTab(t)}
                    >
                        <span className="grid">
                            <span
                                aria-hidden="true"
                                className="invisible col-start-1 row-start-1 font-bold"
                            >
                                {labelFor(t)}
                            </span>
                            <span className="col-start-1 row-start-1 text-center">
                                {labelFor(t)}
                            </span>
                        </span>
                        {matchCounts && t !== 'pendientes' && matchCounts[t] !== undefined && (
                            <span
                                title={translate('detalleEntidad.tabMatches', {
                                    count: matchCounts[t],
                                })}
                                className={`rounded-full text-xs font-bold px-1.5 min-w-5 text-center ${
                                    matchCounts[t] > 0
                                        ? 'bg-primary/20 text-emerald-800 dark:text-primary'
                                        : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                                }`}
                            >
                                {matchCounts[t]}
                            </span>
                        )}
                        {t === 'pendientes' && (
                            <span className="rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold px-1.5 min-w-5 text-center">
                                {pendingCount}
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
