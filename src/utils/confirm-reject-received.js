import { useDialogStore } from '@/store/use-dialog-store';
import { t } from '@/i18n';

export const confirmRejectReceived = (item, onConfirm) =>
    useDialogStore.getState().confirm({
        title: t('compartidos.rejectExpense'),
        message: t('shared.rejectConfirm', {
            name: item.name,
            sender: item.sender_name ?? t('people.otherPerson'),
        }),
        tone: 'danger',
        confirmLabel: t('compartidos.reject'),
        onConfirm,
    });
