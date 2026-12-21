import { useCallback } from 'react';
import { settleQuota, settleQuotasLote } from '@/services/api.js';
import { useSettlementStore } from '@/store/use-settlement-store.js';
import { useSnackbarStore } from '@/store/use-snackbar-store.js';
import { t } from '@/i18n';
import { ensureSettlementActive } from '../utils/settlement-guard';

export function useSettlements(sessionId, onPaid) {
    const handleConfirm = useCallback(
        async (items, { amount = null, amounts = {} } = {}) => {
            try {
                if (!items.length) return [];
                if (!ensureSettlementActive()) return [];

                let updatedItems;
                if (items.length === 1) {
                    updatedItems = [await settleQuota(items[0].id, sessionId, { amount })];
                } else {
                    const ids = items.map((it) => it.id);

                    const { updated } = await settleQuotasLote(ids, sessionId, { amounts });
                    updatedItems = updated;
                }

                useSettlementStore.getState().applyMarked(
                    updatedItems.map((it) => it.id),
                    items.length === 1
                        ? amount != null
                            ? { [String(items[0].id)]: amount }
                            : {}
                        : amounts,
                );

                useSnackbarStore
                    .getState()
                    .show(
                        updatedItems.length === 1
                            ? t('common.expenseMarkedItSRecordedWhenYou')
                            : t('settlement.markedMany', { count: updatedItems.length }),
                        'success',
                        'playlist_add_check',
                    );

                onPaid?.();
                return updatedItems;
            } catch (err) {
                console.error('Error pagando cuotas:', err);
                return [];
            }
        },
        [onPaid, sessionId],
    );

    return { handleConfirm };
}
