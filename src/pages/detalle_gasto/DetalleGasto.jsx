import { Link } from 'react-router-dom';

import HeaderDetalle from './components/HeaderDetalle';
import InfoItem from './components/InfoItem';
import ProgresoPago from './components/ProgresoPago';
import HistorialSection from './components/HistorialSection';
import DeleteExpenseModal from './components/DeleteExpenseModal';
import PendingEditBanner from './components/PendingEditBanner';
import PendingResponsesSection from '@/components/compartidos/PendingResponsesSection';
import { useGastoUI } from './hooks/use-gasto-ui';
import Loader from '@/components/Loader';
import { useEntitiesStore } from '@/store/use-entities-store';
import { formatMoney } from '@/utils/format-money';
import UpdateExpenseModal from '@/components/modals/Expenses/UpdateExpense/UpdateExpenseModal.jsx';
import TransferExpenseModal from './components/TransferExpenseModal.jsx';
import CategoryBadges from '@/components/CategoryBadges';
import ConfirmInstallmentPaymentModal from '@/components/modals/ConfirmPaymentModal/ConfirmPaymentModal';
import { useDialogStore } from '@/store/use-dialog-store';
import { revertDialog } from './utils/historial-eventos';
import { deleteExpenseNotice } from './utils/delete-expense-notice';
import { canPause, needsPauseConfirmation } from '@/utils/expense-pause';
import { currentSessionNoticeLines, useSessionNoticeLines } from '@/components/SessionNotice.jsx';
import SessionNoticeText from '@/components/SessionNoticeText.jsx';
import RemainderBanner from './components/RemainderBanner.jsx';
import { t } from '@/i18n';

export default function DetalleGasto() {
    const {
        gasto,
        history,
        historyRange,
        setHistoryRange,
        porcentaje,
        totalPagado,
        settleQuota,
        revertirPago,
        cancelarReversion,
        cancelarEdicion,
        actualizar,
        transferir,
        compartir,
        transferLock,
        eliminar,
        pausar,
        loading,
        volverALista,
        shared,
        pendingResponses,
        reloadSilently,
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
    } = useGastoUI();
    const { getEntityById } = useEntitiesStore();
    const deleteSessionLines = useSessionNoticeLines(gasto, 'delete');

    if (loading) {
        return <Loader />;
    }

    if (!gasto) return null;

    const ultimoPago = gasto.last_payment ?? null;
    const revertirUltimoPago = () => {
        const dialog = revertDialog({
            movement: ultimoPago,
            gasto,
            number: ultimoPago.payment_number,
            counterpartyName: gasto.shared_counterparty?.name,
        });
        const lines = currentSessionNoticeLines(gasto, 'revert');
        useDialogStore.getState().confirm({
            ...dialog,
            message: (
                <>
                    {dialog.message}
                    <SessionNoticeText lines={lines} />
                </>
            ),
            tone: 'error',
            onConfirm: () => revertirPago(ultimoPago),
        });
    };

    const confirmarCompartir = () => {
        const name = gasto.share_target_name ?? t('people.otherPerson');
        const lines = currentSessionNoticeLines(gasto, 'share', { name });
        useDialogStore.getState().confirm({
            title: t('detalleGasto.syncExpenseWith', { name }),
            message: (
                <>
                    {t('detalleGasto.shareExpenseMessage', { name, expense: gasto.name })}
                    <SessionNoticeText lines={lines} />
                </>
            ),
            tone: 'primary',
            confirmLabel: t('detalleGasto.syncExpense'),
            onConfirm: compartir,
        });
    };

    const avisoEliminar = deleteExpenseNotice(gasto);

    const confirmarPausar = () => {
        const lines = currentSessionNoticeLines(gasto, 'pause');
        useDialogStore.getState().confirm({
            title: t('detalleGasto.pauseExpenseQuestion'),
            message: (
                <>
                    {needsPauseConfirmation(gasto)
                        ? t('detalleGasto.pauseSharedExpenseMessage', {
                              name: gasto.name,
                              counterparty:
                                  gasto.shared_counterparty.name ?? t('people.otherPerson'),
                          })
                        : t('detalleGasto.pauseExpenseMessage', { name: gasto.name })}
                    <SessionNoticeText lines={lines} />
                </>
            ),
            tone: 'primary',
            confirmLabel: t('common.pause'),
            onConfirm: async () => {
                if (await pausar()) volverALista();
            },
        });
    };

    return (
        <div className="w-full bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display">
            <div className="sm:px-2 md:px-6 lg:px-10 py-2 sm:py-6 flex justify-center">
                <div className="w-full max-w-[960px] flex flex-col gap-6 sm:gap-8">
                    {!loading ? (
                        <HeaderDetalle
                            gasto={gasto}
                            marcarProxima={() => setConfirmOpen(true)}
                            abrirEditar={() => setEditOpen(true)}
                            abrirTransferir={() => setTransferOpen(true)}
                            abrirCompartir={confirmarCompartir}
                            abrirEliminar={() => setDeleteOpen(true)}
                            abrirPausar={canPause(gasto) ? confirmarPausar : undefined}
                            transferLock={transferLock}
                            onRevertLast={ultimoPago ? revertirUltimoPago : undefined}
                            revertLastDisabled={ultimoPago?.reversal_requested_by_user_id != null}
                        />
                    ) : null}
                    <PendingResponsesSection
                        shared={shared}
                        responses={pendingResponses}
                        onResolved={reloadSilently}
                    />
                    {pendingResponses.ediciones.length === 0 && (
                        <PendingEditBanner gasto={gasto} onCancel={cancelarEdicion} />
                    )}
                    {!loading && <RemainderBanner gasto={gasto} />}
                    <div className="bg-white dark:bg-[#111714] rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-6">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 sm:gap-y-6">
                            <InfoItem
                                label={t('common.entity')}
                                value={
                                    gasto.financial_entity_id ? (
                                        <Link
                                            to={`/app/entidades/${gasto.financial_entity_id}`}
                                            className="text-primary hover:underline"
                                        >
                                            {getEntityById(gasto.financial_entity_id)?.name ??
                                                t('detalleGasto.viewEntity')}
                                        </Link>
                                    ) : null
                                }
                            />
                            <InfoItem
                                label={t('detalleGasto.totalAmount')}
                                value={formatMoney(gasto.amount, gasto.currency_type)}
                            />
                            <InfoItem label={t('common.currency')} value={gasto.currency_type} />
                        </div>

                        <CategoryBadges categories={gasto.categories} />

                        <ProgresoPago
                            gasto={gasto}
                            porcentaje={porcentaje}
                            totalPagado={totalPagado}
                            loading={loading}
                        />
                    </div>
                    <HistorialSection
                        gasto={gasto}
                        history={history}
                        range={historyRange}
                        onRangeChange={setHistoryRange}
                        onRevert={revertirPago}
                        onCancelReversion={cancelarReversion}
                    />
                </div>
            </div>

            <ConfirmInstallmentPaymentModal
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={async (_items, { comment, quotas, amount } = {}) => {
                    setConfirmLoading(true);
                    try {
                        await settleQuota({ comment, quotas, amount });
                    } finally {
                        setConfirmLoading(false);
                        setConfirmOpen(false);
                    }
                }}
                loading={confirmLoading}
                items={gasto ? [gasto] : []}
                entityName={getEntityById(gasto?.financial_entity_id)?.name ?? ''}
                settlementActive={false}
                allowComment
                allowMultipleQuotas
            />

            <DeleteExpenseModal
                open={deleteOpen}
                notice={
                    <>
                        {t(avisoEliminar.key, avisoEliminar.params)}
                        <SessionNoticeText lines={deleteSessionLines} />
                    </>
                }
                onCancel={() => setDeleteOpen(false)}
                onDelete={async () => {
                    if (await eliminar()) volverALista();
                }}
            />

            {transferOpen && (
                <TransferExpenseModal
                    gasto={gasto}
                    onClose={() => setTransferOpen(false)}
                    onTransfer={async (entityId, entityName) => {
                        await transferir(entityId, entityName);
                        setTransferOpen(false);
                    }}
                />
            )}

            {editOpen && (
                <UpdateExpenseModal
                    gasto={gasto}
                    open={editOpen}
                    onClose={() => setEditOpen(false)}
                    onSave={async (payload) => {
                        await actualizar(payload);
                        setEditOpen(false);
                    }}
                />
            )}
        </div>
    );
}
