import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import { t } from '@/i18n';

export default function DescartarModal({ item, loading, onClose, onConfirm }) {
    return (
        <ConfirmDeleteModal
            open
            title={t('compartidos.discardExpense')}
            message={t('shared.discardMessage', {
                name: item.name,
                receiver: item.receiver_name ?? t('people.otherPerson'),
            })}
            confirmLabel={t('common.discard')}
            loading={loading}
            onCancel={onClose}
            onConfirm={onConfirm}
        />
    );
}
