import { useState } from 'react';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import { t } from '@/i18n';

export default function DeleteExpenseModal({ open, notice, onCancel, onDelete }) {
    const [deleting, setDeleting] = useState(false);

    return (
        <ConfirmDeleteModal
            open={open}
            title={t('detalleGasto.deleteExpense')}
            message={notice}
            confirmLabel={t('common.delete')}
            cancelLabel={t('common.cancel')}
            loading={deleting}
            onCancel={onCancel}
            onConfirm={async () => {
                setDeleting(true);
                try {
                    await onDelete();
                } finally {
                    setDeleting(false);
                    onCancel();
                }
            }}
        />
    );
}
