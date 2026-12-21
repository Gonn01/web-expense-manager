import { useCallback } from 'react';
import useAuth from '@/store/use-auth-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { fetchGastoById, solicitarEdicionCompartida, updateGasto } from '@/services/api';
import { sharedEditChanges } from '@/utils/shared-edit';
import { t } from '@/i18n';

export function useExpenseEdit() {
    const { sessionId } = useAuth();

    const saveEdit = useCallback(
        async (gasto, payload, { vigente: known } = {}) => {
            const vigente = known ?? (await fetchGastoById(gasto.id, sessionId));
            const changes = vigente.shared_edit_locks ? sharedEditChanges(gasto, payload) : null;
            if (!changes) return updateGasto(gasto.id, payload, sessionId);

            await solicitarEdicionCompartida(gasto.id, changes, sessionId);
            const { image_url, category_ids } = payload;
            const updated = await updateGasto(gasto.id, { image_url, category_ids }, sessionId);
            const otra = gasto.shared_counterparty?.name ?? t('people.otherPerson');
            useSnackbarStore
                .getState()
                .show(t('detail.editRequestSent', { name: otra }), 'success', 'pending_actions');
            return updated;
        },
        [sessionId],
    );

    return { saveEdit };
}
