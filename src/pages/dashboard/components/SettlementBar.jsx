import { useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon';
import InfoTooltip from '@/components/InfoTooltip';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { useDialogStore } from '@/store/use-dialog-store';
import { useSettlement } from '../hooks/use-settlement.js';
import { t } from '@/i18n';

const percentOf = (count, total) =>
    total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;

export function SettlementBar({ totalItems = 0, postponedItems = 0 }) {
    const { active, checkedCount, startedLabel } = useSettlement();
    const finishSession = useSettlementStore((s) => s.finishSession);
    const discardSession = useSettlementStore((s) => s.discardSession);
    const showSnackbar = useSnackbarStore((s) => s.show);
    const navigate = useNavigate();
    const confirmDialog = useDialogStore((s) => s.confirm);

    if (!active) return null;

    const checkedPct = percentOf(checkedCount, totalItems);
    const postponedPct = Math.min(100 - checkedPct, percentOf(postponedItems, totalItems));

    const handleFinish = async () => {
        if (checkedCount === 0) {
            showSnackbar(
                t('dashboard.markAtLeastOneExpenseToFinish'),
                'info',
                'playlist_add_check',
            );
            return;
        }
        let snapshot;
        await confirmDialog({
            title: t('dashboard.finishSettlement'),
            message: t('dashboard.finishThisMonthSSettlementPaymentsFor'),
            tone: 'info',
            confirmLabel: t('common.finish'),
            onConfirm: async () => {
                snapshot = await finishSession();
            },
        });
        if (snapshot) {
            showSnackbar(t('dashboard.settlementClosedWeSavedThisMonthS'), 'success');
            navigate(`/app/settlement/${snapshot.id}`);
        }
    };

    const handleDiscard = async () => {
        await confirmDialog({
            title: t('dashboard.discardSession'),
            message: t('dashboard.discardThisSessionTheMarksAreLost'),
            tone: 'error',
            confirmLabel: t('common.discard'),
            onConfirm: discardSession,
        });
    };

    return (
        <div
            data-tour="settlement"
            className="mb-4 rounded-xl border border-primary/30 bg-primary/5 dark:bg-primary/10 px-4 py-3"
        >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex flex-wrap items-center gap-2 text-primary font-bold">
                    <Icon name="playlist_add_check" />
                    {t('dashboard.settleMode')}
                    {startedLabel && (
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                            {t('dashboard.started')} {startedLabel}
                        </span>
                    )}
                    <InfoTooltip align="start" text={t('settlement.activeInfo')} />
                </div>

                <div className="flex items-center gap-2 basis-full sm:basis-auto sm:min-w-[180px] flex-1">
                    <div
                        data-testid="settlement-progress"
                        className="h-2 flex-1 flex rounded-full bg-black/10 dark:bg-white/10 overflow-hidden"
                    >
                        <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${checkedPct}%` }}
                        />
                        <div
                            className="h-full bg-sky-500 dark:bg-sky-400 transition-all"
                            style={{ width: `${postponedPct}%` }}
                        />
                    </div>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {checkedCount}
                        {totalItems > 0 ? ` / ${totalItems}` : ''} {t('dashboard.marked')}
                        {postponedItems > 0 && (
                            <span className="text-sky-600 dark:text-sky-400">
                                {' · '}
                                {t('dashboard.postponedCount', { count: postponedItems })}
                            </span>
                        )}
                    </span>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                    <button
                        onClick={handleDiscard}
                        className="cursor-pointer text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                        {t('common.discard')}
                    </button>
                    <button
                        onClick={handleFinish}
                        className="cursor-pointer flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-background-dark text-sm font-bold hover:bg-primary/90 transition-colors"
                    >
                        <Icon name="check_circle" className="text-base" />
                        {t('common.finish')}
                    </button>
                </div>
            </div>
        </div>
    );
}
