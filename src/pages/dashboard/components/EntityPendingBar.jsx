import Icon from '@/components/Icon';
import { TONES } from '@/utils/movement-styles';
import { pendingApprovalLabel } from '../utils/pending-approval-text';
import { t } from '@/i18n';

export const PendingKind = Object.freeze({ YOURS: 'yours', THEIRS: 'theirs' });

export default function EntityPendingBar({ yoursCount, theirsCount, counterparty, onViewMore }) {
    if (yoursCount === 0 && theirsCount === 0) return null;
    const split = yoursCount > 0 && theirsCount > 0;

    return (
        <div className={`mx-2 my-2 grid grid-cols-1 gap-2 ${split ? 'sm:grid-cols-2' : ''}`}>
            {yoursCount > 0 && (
                <PendingHalf
                    tone={TONES.info}
                    background="bg-sky-50 dark:bg-sky-500/10"
                    titleColor="text-sky-700 dark:text-sky-400"
                    icon="inbox"
                    title={
                        split
                            ? t('dashboard.yoursPending', { count: yoursCount })
                            : t('dashboard.toRespond', { count: yoursCount })
                    }
                    onViewMore={() => onViewMore(PendingKind.YOURS)}
                />
            )}
            {theirsCount > 0 && (
                <PendingHalf
                    tone={TONES.warning}
                    background="bg-amber-50 dark:bg-amber-500/10"
                    titleColor="text-amber-700 dark:text-amber-400"
                    icon="hourglass_top"
                    title={
                        split
                            ? t('dashboard.waitingOn', { count: theirsCount, name: counterparty })
                            : pendingApprovalLabel(theirsCount)
                    }
                    hint={
                        split
                            ? null
                            : theirsCount === 1
                              ? t('dashboard.theOtherPersonHasnTAcceptedIt')
                              : t('dashboard.theOtherPersonHasnTAcceptedThem')
                    }
                    onViewMore={() => onViewMore(PendingKind.THEIRS)}
                />
            )}
        </div>
    );
}

function PendingHalf({ tone, background, titleColor, icon, title, hint, onViewMore }) {
    return (
        <div
            className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border-l-4 ${tone.border} ${background} px-3 py-2.5`}
        >
            <span
                className={`shrink-0 flex items-center justify-center size-8 rounded-full ${tone.badge}`}
            >
                <Icon name={icon} className="text-lg" />
            </span>
            <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold break-words ${titleColor}`}>{title}</p>
                {hint && <p className="text-xs text-slate-600 dark:text-slate-400">{hint}</p>}
            </div>
            <button
                type="button"
                onClick={onViewMore}
                className="cursor-pointer shrink-0 ml-auto text-sm font-bold text-primary hover:underline"
            >
                {t('dashboard.viewMore')}
            </button>
        </div>
    );
}
