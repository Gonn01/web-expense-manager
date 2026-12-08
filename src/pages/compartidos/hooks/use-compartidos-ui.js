import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SHARED_ENTITY_PARAM } from '@/utils/shared-entity-path';
import { confirmRejectReceived } from '@/utils/confirm-reject-received';
import { useDialogStore } from '@/store/use-dialog-store';
import { useExpenseEdit } from '@/hooks/use-expense-edit';
import { t } from '@/i18n';

export function useCompartidosUI({ aprobar, rechazar, descartar, retirar, crearGasto, recargar }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const entityFilter = searchParams.get(SHARED_ENTITY_PARAM);
    const [aprobarTarget, setAprobarTarget] = useState(null);
    const [descartarTarget, setDescartarTarget] = useState(null);
    const [openNewExpense, setOpenNewExpense] = useState(false);
    const [savingExpense, setSavingExpense] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const { saveEdit } = useExpenseEdit();

    const clearFilter = () =>
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete(SHARED_ENTITY_PARAM);
                return next;
            },
            { replace: true },
        );

    const handleAprobar = async (entityId, newEntityName) => {
        await aprobar(aprobarTarget.id, entityId, newEntityName);
        setAprobarTarget(null);
    };

    const handleRechazar = (item) => confirmRejectReceived(item, () => rechazar(item.id));

    const handleRetirar = (item) =>
        useDialogStore.getState().confirm({
            title: t('compartidos.withdrawExpenseTitle'),
            message: t('compartidos.withdrawExpenseMessage', {
                expense: item.name,
                name: item.receiver_name ?? item.receiver_email ?? t('common.theOtherPerson'),
            }),
            tone: 'error',
            confirmLabel: t('compartidos.withdrawExpense'),
            onConfirm: () => retirar(item.id),
        });

    const handleDescartar = async () => {
        const done = await descartar(descartarTarget.id);
        if (done) setDescartarTarget(null);
    };

    const handleSaveEdit = async (payload) => {
        await saveEdit(editTarget, payload, { vigente: editTarget });
        setEditTarget(null);
        recargar();
    };

    const handleCreateExpense = async (payload) => {
        setSavingExpense(true);
        try {
            await crearGasto(payload);
            setOpenNewExpense(false);
        } catch (err) {
            console.error('Error creando gasto:', err);
        } finally {
            setSavingExpense(false);
        }
    };

    return {
        entityFilter,
        clearFilter,
        aprobarTarget,
        setAprobarTarget,
        descartarTarget,
        setDescartarTarget,
        openNewExpense,
        setOpenNewExpense,
        savingExpense,
        handleAprobar,
        handleRechazar,
        handleDescartar,
        handleRetirar,
        handleCreateExpense,
        editTarget,
        setEditTarget,
        handleSaveEdit,
    };
}
