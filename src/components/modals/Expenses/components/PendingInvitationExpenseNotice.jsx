import SharedExpenseNotice from './SharedExpenseNotice';
import { hasPendingInvitation } from '@/utils/entity-invitation';
import { t } from '@/i18n';

export default function PendingInvitationExpenseNotice({ entity }) {
    if (!hasPendingInvitation(entity)) return null;
    return (
        <SharedExpenseNotice
            icon="schedule_send"
            text={t('payment.pendingInvitationExpenseNotice', { entity: entity.name })}
        />
    );
}
