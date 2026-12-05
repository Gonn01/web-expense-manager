import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import { exportSummaryCsv } from '@/components/ExportCsvButton';
import { useSettlementStore } from '@/store/use-settlement-store';
import { csvRowsFromGroups, groupsCsvFileLabel } from '@/utils/summary-csv';
import { t } from '@/i18n';

const CHECKBOX_CLASS = 'size-4 accent-primary cursor-pointer';

export default function DashboardExportCsvModal({ groups, onClose }) {
    const exportable = useMemo(() => groups.filter((g) => g.items.length > 0), [groups]);
    const [selected, setSelected] = useState(() => new Set(exportable.map((g) => g.id)));
    const [includePostponed, setIncludePostponed] = useState(false);
    const settlementActive = useSettlementStore((s) => s.active);
    const checkedExpenses = useSettlementStore((s) => s.checkedExpenses);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    const chosen = exportable.filter((g) => selected.has(g.id));
    const allSelected = exportable.length > 0 && chosen.length === exportable.length;
    const hasPostponed = chosen.some((g) => g.items.some((it) => it.is_postponed));

    const toggle = (id) =>
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    const toggleAll = () =>
        setSelected(allSelected ? new Set() : new Set(exportable.map((g) => g.id)));

    const handleExport = () => {
        const isPaid = (it) => settlementActive && Boolean(checkedExpenses[String(it.id)]);
        exportSummaryCsv(
            groupsCsvFileLabel(chosen),
            csvRowsFromGroups(chosen, { isPaid, includePostponed }),
        );
        onClose();
    };

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 sm:p-6"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="dashboard-export-csv-title"
                className="flex flex-col w-full max-w-lg max-h-full overflow-hidden bg-white dark:bg-[#18211b] rounded-xl border border-slate-300 dark:border-[#3d5245] shadow-xl"
            >
                <div className="flex items-center justify-between gap-3 p-4 sm:px-6 border-b border-slate-200 dark:border-[#3d5245]">
                    <h2
                        id="dashboard-export-csv-title"
                        className="text-slate-900 dark:text-white text-xl font-bold tracking-tight"
                    >
                        {t('csv.exportTitle')}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('common.close')}
                        className="cursor-pointer flex items-center justify-center size-9 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                        <Icon name="close" />
                    </button>
                </div>

                {exportable.length === 0 ? (
                    <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
                        {t('csv.noEntities')}
                    </p>
                ) : (
                    <div className="flex flex-col min-h-0">
                        <label className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-[#3d5245] text-sm font-bold text-slate-900 dark:text-white cursor-pointer">
                            <input
                                type="checkbox"
                                className={CHECKBOX_CLASS}
                                checked={allSelected}
                                ref={(el) => {
                                    if (el) el.indeterminate = chosen.length > 0 && !allSelected;
                                }}
                                onChange={toggleAll}
                            />
                            {t('csv.selectAll', { count: exportable.length })}
                        </label>
                        <ul className="overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                            {exportable.map((g) => {
                                const currencies = [
                                    ...new Set(g.items.map((it) => it.currency_type)),
                                ].join('/');
                                return (
                                    <li key={g.id}>
                                        <label className="flex items-center gap-3 px-4 sm:px-6 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5">
                                            <input
                                                type="checkbox"
                                                className={CHECKBOX_CLASS}
                                                checked={selected.has(g.id)}
                                                onChange={() => toggle(g.id)}
                                            />
                                            <span className="flex-1 min-w-0 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                                {g.name}
                                            </span>
                                            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                                                {t('csv.entityExpenses', { count: g.items.length })}
                                            </span>
                                            <span className="shrink-0 w-20 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                {currencies}
                                            </span>
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="flex flex-col gap-2 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-[#3d5245]">
                            {hasPostponed && (
                                <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className={CHECKBOX_CLASS}
                                        checked={includePostponed}
                                        onChange={(e) => setIncludePostponed(e.target.checked)}
                                    />
                                    {t('csv.includePostponed')}
                                </label>
                            )}
                            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <Icon name="filter_alt" className="text-sm" />
                                {t('csv.filtersApplied')}
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 p-4 sm:px-6 bg-slate-50/60 dark:bg-[#1c2620]/60 border-t border-slate-300 dark:border-[#3d5245]">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer w-full sm:w-auto h-11 px-5 rounded-lg bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white text-sm font-bold transition-colors hover:bg-slate-200 dark:hover:bg-[#34453a]"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={chosen.length === 0}
                        className="cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto h-11 px-5 rounded-lg bg-primary text-[#111714] text-sm font-bold transition-opacity hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Icon name="download" />
                        {t('csv.exportSelected', { count: chosen.length })}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
