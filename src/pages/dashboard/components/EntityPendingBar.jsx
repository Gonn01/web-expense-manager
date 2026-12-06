import { TONES } from '@/utils/movement-styles';
import { pendingApprovalLabel } from '../utils/pending-approval-text';
import { t } from '@/i18n';
import PendingHalf from './PendingHalf';

export const PendingKind = Object.freeze({ YOURS: 'yours', THEIRS: 'theirs' });

const PENDING_STYLE = {
    tone: TONES.warning,
    background: 'bg-amber-50 dark:bg-amber-500/10',
    titleColor: 'text-amber-700 dark:text-amber-400',
};

export default function EntityPendingBar({ yoursCount, theirsCount, counterparty, onViewMore }) {
    if (yoursCount === 0 && theirsCount === 0) return null;
    const split = yoursCount > 0 && theirsCount > 0;

    return (
        <div className={`mx-2 my-2 grid grid-cols-1 gap-2 ${split ? 'sm:grid-cols-2' : ''}`}>
            {yoursCount > 0 && (
                <PendingHalf
                    {...PENDING_STYLE}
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
                    {...PENDING_STYLE}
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
