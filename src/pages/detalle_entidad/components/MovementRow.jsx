import { MovementType } from '@/utils/enums';
import Icon from '@/components/Icon';
import { TONES, movementStyle } from '@/utils/movement-styles';
import { getIntlLocale, t } from '@/i18n';

const MOVEMENT_LABELS = {
    [MovementType.CREATION]: t('common.entityCreated'),
    [MovementType.PURCHASE_CREATED]: t('common.expenseCreated'),
    [MovementType.EDITED]: t('detalleEntidad.edited'),
    [MovementType.DELETE]: t('common.expenseDeleted'),
    [MovementType.RESTORE]: t('common.expenseRestored'),
    [MovementType.PAUSED]: t('common.expensePaused'),
    [MovementType.RESUMED]: t('common.expenseResumed'),
    [MovementType.LINK]: t('detalleEntidad.userLinked'),
    [MovementType.UNLINK]: t('detalleEntidad.userUnlinked'),
    [MovementType.ENTITY_DELETED]: t('detalleEntidad.entityDeleted'),
    [MovementType.ENTITY_RESTORED]: t('detalleEntidad.entityRestored'),
    [MovementType.POSTPONED]: t('detalleEntidad.postponementAdded'),
    [MovementType.UNPOSTPONED]: t('common.postponementRemoved'),
    [MovementType.PAYMENT]: t('common.payment'),
    [MovementType.REFUND]: t('detalleEntidad.refund'),
    [MovementType.PENDING_PAYMENT]: t('detalleEntidad.pendingPayment'),
    [MovementType.PAYMENT_REJECTED]: t('common.paymentRejected'),
    [MovementType.PAYMENT_WITHDRAWN]: t('common.paymentWithdrawn'),
};

export default function MovementRow({ mov }) {
    const style = movementStyle(mov.movement_type);
    const meta = { ...style, label: MOVEMENT_LABELS[mov.movement_type] ?? mov.movement_type };
    const tone = TONES[style.tone];

    return (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3 py-3">
            <div className="flex items-start gap-3 min-w-0">
                <span
                    className={`shrink-0 flex items-center justify-center size-8 rounded-full ${tone.badge}`}
                >
                    <Icon name={meta.icon} className="text-lg" />
                </span>
                <div className="min-w-0 pt-0.5">
                    <p className="text-sm text-zinc-700 dark:text-zinc-200">{meta.label}</p>
                    {mov.detail && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 break-words">
                            {mov.detail}
                        </p>
                    )}
                </div>
            </div>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0 pl-11 sm:pl-0">
                {new Date(mov.created_at).toLocaleString(getIntlLocale())}
            </span>
        </div>
    );
}
