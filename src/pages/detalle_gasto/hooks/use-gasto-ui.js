import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGastoData } from './use-gasto-data';
import { useEntitiesStore } from '@/store/use-entities-store';
import { transferBlockReason } from '../utils/expense-transfer.js';

const EMPTY_RANGE = { from: '', to: '' };

export function useGastoUI() {
    const nav = useNavigate();
    const [historyRange, setHistoryRange] = useState(EMPTY_RANGE);
    const [editOpen, setEditOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const {
        gasto,
        setGasto,
        history,
        actualizar,
        transferir,
        compartir,
        settleQuota,
        revertirPago,
        cancelarReversion,
        cancelarEdicion,
        eliminar,
        pausar,
        leavePaused,
        load,
        loading,
        shared,
        pendingResponses,
    } = useGastoData({ historyRange });
    const entities = useEntitiesStore((s) => s.entities);

    const transferLock = useMemo(() => transferBlockReason(gasto, entities), [gasto, entities]);

    const totalPagado = useMemo(() => {
        if (!gasto) return 0;
        return gasto.payed_quotas * gasto.amount_per_quota;
    }, [gasto]);

    const porcentaje = useMemo(() => {
        return gasto?.fixed_expense ? 100 : gasto ? (totalPagado / gasto.amount) * 100 : 0;
    }, [gasto, totalPagado]);

    const volverALista = () => {
        if (!gasto) return;
        nav(`/app/entidades/${gasto.financial_entity_id}`);
    };

    const onSeleccionAdjuntos = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const nuevos = files.map((f) => ({
            name: f.name,
            url: URL.createObjectURL(f),
        }));

        setGasto((prev) => ({ ...prev, adjuntos: [...prev.adjuntos, ...nuevos] }));
    };

    return {
        gasto,
        history,
        historyRange,
        setHistoryRange,
        totalPagado,
        porcentaje,
        loading,
        actualizar,
        transferir,
        transferLock,
        compartir,
        settleQuota,
        revertirPago,
        cancelarReversion,
        cancelarEdicion,
        eliminar,
        pausar,
        onSeleccionAdjuntos,
        volverALista,
        shared,
        pendingResponses,
        editOpen,
        setEditOpen,
        transferOpen,
        setTransferOpen,
        confirmOpen,
        setConfirmOpen,
        confirmLoading,
        setConfirmLoading,
        deleteOpen,
        setDeleteOpen,
        reloadSilently: (resolved) =>
            resolved?.approvedEdit?.changes?.paused === true ? leavePaused() : load(true),
    };
}
