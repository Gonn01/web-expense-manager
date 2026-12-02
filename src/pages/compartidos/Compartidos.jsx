import { useCompartidos } from '@/hooks/use-compartidos';
import RecibidoCard from '@/components/compartidos/RecibidoCard';
import EmitidoCard from './components/EmitidoCard';
import PagoCompartidoCard from '@/components/compartidos/PagoCompartidoCard';
import ReversionCard from '@/components/compartidos/ReversionCard';
import EdicionCard from '@/components/compartidos/EdicionCard';
import AprobarModal from '@/components/compartidos/AprobarModal';
import { confirmRejectReceived } from '@/components/compartidos/confirm-reject-received';
import DescartarModal from './components/DescartarModal';
import NewExpenseModal from '@/components/modals/Expenses/NewExpense/NewExpenseModal';
import Loader from '@/components/Loader';
import Icon from '@/components/Icon';
import Collapse from '@/components/Collapse';
import InfoTooltip from '@/components/InfoTooltip';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SHARED_ENTITY_PARAM } from '@/pages/dashboard/utils/shared-entity-path';
import useAuth from '@/store/use-auth-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import {
    edicionGroup,
    emitidoGroup,
    groupByEntity,
    onlyEntity,
    pagoGroup,
    recibidoGroup,
    reversionGroup,
} from './utils/group-by-entity';
import { countPagosByPurchase } from '@/utils/compartidos-pending';
import { t } from '@/i18n';

export default function Compartidos() {
    const {
        compartidos,
        pagos,
        reversiones,
        ediciones,
        aprobarEdicion,
        rechazarEdicion,
        cancelarEdicion,
        loading,
        loadingActions,
        aprobar,
        rechazar,
        reintentar,
        descartar,
        confirmarPago,
        rechazarPago,
        retirarPago,
        aceptarReversion,
        rechazarReversion,
        cancelarReversion,
        crearGasto,
    } = useCompartidos();
    const [searchParams, setSearchParams] = useSearchParams();
    const entityFilter = searchParams.get(SHARED_ENTITY_PARAM);
    const [aprobarTarget, setAprobarTarget] = useState(null);
    const [descartarTarget, setDescartarTarget] = useState(null);
    const { user } = useAuth();
    const entities = useEntitiesStore((s) => s.entities);
    const [openNewExpense, setOpenNewExpense] = useState(false);
    const [savingExpense, setSavingExpense] = useState(false);
    const actionFor = (key) => loadingActions.find((action) => action.id === key);

    const handleAprobar = async (entityId, newEntityName) => {
        await aprobar(aprobarTarget.id, entityId, newEntityName);
        setAprobarTarget(null);
    };

    const handleRechazar = (item) => confirmRejectReceived(item, () => rechazar(item.id));

    const handleDescartar = async () => {
        const done = await descartar(descartarTarget.id);
        if (done) setDescartarTarget(null);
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

    const recibidosPendientes = compartidos.recibidos.filter(
        (r) => r.status === 'PENDING_APPROVAL',
    );
    const recibidosRechazados = compartidos.recibidos.filter((r) => r.status === 'REJECTED');
    const emitidosPendientes = compartidos.emitidos.filter(
        (e) => e.copy_status === 'PENDING_APPROVAL',
    );
    const emitidosRechazados = compartidos.emitidos.filter((e) => e.copy_status === 'REJECTED');
    const porConfirmarByPurchase = countPagosByPurchase(pagos.porConfirmar);
    const esperandoByPurchase = countPagosByPurchase(pagos.esperando);

    const allNeedsAction = [
        ...pagos.porConfirmar.map((p) => ({
            key: `pago-${p.movement_id}`,
            group: pagoGroup(p, entities, user?.id),
            element: (
                <PagoCompartidoCard
                    pago={p}
                    variant="porConfirmar"
                    pendingCount={porConfirmarByPurchase.get(p.purchase_id)}
                    loading={actionFor(`movement-${p.movement_id}`)}
                    onConfirmar={(id) => confirmarPago(id)}
                    onRechazar={(id) => rechazarPago(id)}
                />
            ),
        })),
        ...reversiones.porConfirmar.map((r) => ({
            key: `reversion-${r.movement_id}`,
            group: reversionGroup(r, entities, user?.id),
            element: (
                <ReversionCard
                    reversion={r}
                    variant="porConfirmar"
                    loading={actionFor(`movement-${r.movement_id}`)}
                    onAceptar={(id) => aceptarReversion(id)}
                    onRechazar={(id) => rechazarReversion(id)}
                />
            ),
        })),
        ...ediciones.porConfirmar.map((e) => ({
            key: `edicion-${e.id}`,
            group: edicionGroup(e, entities, user?.id),
            element: (
                <EdicionCard
                    edicion={e}
                    variant="porConfirmar"
                    loading={actionFor(`edicion-${e.id}`)}
                    onAprobar={aprobarEdicion}
                    onRechazar={rechazarEdicion}
                />
            ),
        })),
        ...recibidosPendientes.map((item) => ({
            key: `recibido-${item.id}`,
            group: recibidoGroup(item, entities),
            element: (
                <RecibidoCard
                    item={item}
                    loading={actionFor(`gasto-${item.id}`)}
                    onAprobar={(g) => setAprobarTarget(g)}
                    onRechazar={() => handleRechazar(item)}
                />
            ),
        })),
        ...emitidosRechazados.map((item) => ({
            key: `emitido-${item.id}`,
            group: emitidoGroup(item, entities),
            element: (
                <EmitidoCard
                    item={item}
                    loading={actionFor(`gasto-${item.id}`)}
                    onReintentar={(id) => reintentar(id)}
                    onDescartar={(g) => setDescartarTarget(g)}
                />
            ),
        })),
    ];

    const allWaitingOther = [
        ...emitidosPendientes.map((item) => ({
            key: `emitido-${item.id}`,
            group: emitidoGroup(item, entities),
            element: (
                <EmitidoCard
                    item={item}
                    loading={actionFor(`gasto-${item.id}`)}
                    onReintentar={(id) => reintentar(id)}
                    onDescartar={(g) => setDescartarTarget(g)}
                />
            ),
        })),
        ...pagos.esperando.map((p) => ({
            key: `pago-${p.movement_id}`,
            group: pagoGroup(p, entities, user?.id),
            element: (
                <PagoCompartidoCard
                    pago={p}
                    variant="esperando"
                    pendingCount={esperandoByPurchase.get(p.purchase_id)}
                    loading={actionFor(`movement-${p.movement_id}`)}
                    onRetirar={(id) => retirarPago(id)}
                />
            ),
        })),
        ...reversiones.esperando.map((r) => ({
            key: `reversion-${r.movement_id}`,
            group: reversionGroup(r, entities, user?.id),
            element: (
                <ReversionCard
                    reversion={r}
                    variant="esperando"
                    loading={actionFor(`movement-${r.movement_id}`)}
                    onCancelar={(id) => cancelarReversion(id)}
                />
            ),
        })),
        ...ediciones.esperando.map((e) => ({
            key: `edicion-${e.id}`,
            group: edicionGroup(e, entities, user?.id),
            element: (
                <EdicionCard
                    edicion={e}
                    variant="esperando"
                    loading={actionFor(`edicion-${e.id}`)}
                    onCancelar={cancelarEdicion}
                />
            ),
        })),
    ];

    const allRejected = recibidosRechazados.map((item) => ({
        key: `recibido-${item.id}`,
        group: recibidoGroup(item, entities),
        element: (
            <RecibidoCard
                item={item}
                loading={actionFor(`gasto-${item.id}`)}
                onAprobar={(g) => setAprobarTarget(g)}
                onRechazar={() => handleRechazar(item)}
            />
        ),
    }));

    const needsAction = onlyEntity(allNeedsAction, entityFilter);
    const waitingOther = onlyEntity(allWaitingOther, entityFilter);
    const rejected = onlyEntity(allRejected, entityFilter);
    const filteredEntity = entityFilter
        ? entities.find((e) => String(e.id) === String(entityFilter))
        : null;
    const isEmpty =
        allNeedsAction.length === 0 && allWaitingOther.length === 0 && allRejected.length === 0;
    const filterEmpty =
        !isEmpty && needsAction.length === 0 && waitingOther.length === 0 && rejected.length === 0;
    const clearFilter = () =>
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete(SHARED_ENTITY_PARAM);
                return next;
            },
            { replace: true },
        );

    if (loading) return <Loader />;

    return (
        <>
            <div className="mb-6">
                <h1 className="text-3xl sm:text-4xl font-black dark:text-white flex items-center gap-2">
                    {t('common.shared')}
                    <InfoTooltip align="start" text={t('shared.info')} />
                </h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    {t('notifications.sharedSubtitle')}
                </p>
            </div>

            {entityFilter && !isEmpty && (
                <div
                    role="status"
                    className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2"
                >
                    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        <Icon name="filter_alt" className="text-base shrink-0" />
                        <span className="min-w-0 break-words">
                            {t('compartidos.filteredByEntity', {
                                name: filteredEntity?.name ?? t('common.noEntity'),
                            })}
                        </span>
                    </span>
                    <button
                        type="button"
                        onClick={clearFilter}
                        className="cursor-pointer text-sm font-bold text-primary hover:underline"
                    >
                        {t('compartidos.showAll')}
                    </button>
                </div>
            )}

            {isEmpty ? (
                <EmptyState onNewExpense={() => setOpenNewExpense(true)} />
            ) : filterEmpty ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {t('compartidos.nothingForEntity')}
                </p>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    <SubSection
                        title={t('compartidos.needsYourAction')}
                        icon="priority_high"
                        items={needsAction}
                    />

                    <SubSection
                        title={t('compartidos.waitingOnTheOtherPerson')}
                        icon="hourglass_top"
                        items={waitingOther}
                    />
                </div>
            )}

            {openNewExpense && (
                <NewExpenseModal
                    onClose={() => setOpenNewExpense(false)}
                    onSave={handleCreateExpense}
                    saving={savingExpense}
                />
            )}

            {rejected.length > 0 && (
                <div className="mt-6">
                    <SubSection
                        title={t('compartidos.rejectedByYou')}
                        icon="block"
                        items={rejected}
                    />
                </div>
            )}

            {aprobarTarget && (
                <AprobarModal
                    open={true}
                    gasto={aprobarTarget}
                    loading={actionFor(`gasto-${aprobarTarget.id}`)?.kind === 'aprobar'}
                    onClose={() => setAprobarTarget(null)}
                    onConfirm={handleAprobar}
                />
            )}

            {descartarTarget && (
                <DescartarModal
                    key={descartarTarget.id}
                    item={descartarTarget}
                    loading={actionFor(`gasto-${descartarTarget.id}`)?.kind === 'descartar'}
                    onClose={() => setDescartarTarget(null)}
                    onConfirm={handleDescartar}
                />
            )}
        </>
    );
}

function EmptyState({ onNewExpense }) {
    return (
        <div className="flex flex-col items-center text-center gap-3 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-10">
            <Icon name="group" className="text-4xl text-zinc-400 dark:text-zinc-500" />
            <p className="text-lg font-bold text-zinc-800 dark:text-white">
                {t('compartidos.youHaveNoPendingSharedExpenses')}
            </p>
            <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">
                {t('compartidos.toShareAnExpenseWithSomeoneLink')}
            </p>
            <button
                onClick={onNewExpense}
                className="cursor-pointer mt-2 flex items-center h-11 px-5 rounded-lg bg-primary text-background-dark font-bold"
            >
                <Icon name="add_circle" className="mr-2" />
                {t('common.createExpenseDebt')}
            </button>
        </div>
    );
}

function SubSection({ title, icon, items }) {
    const groups = groupByEntity(items);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-200">
                <Icon name={icon} className="text-base" />
                {title}
                <span className="text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                    {items.length}
                </span>
            </div>

            {items.length === 0 ? (
                <p className="text-sm text-zinc-400 dark:text-zinc-600 pl-6">
                    {t('compartidos.nothingHere')}
                </p>
            ) : (
                <div className="flex flex-col gap-2">
                    {groups.map((group) => (
                        <EntityGroup key={group.key} group={group} />
                    ))}
                </div>
            )}
        </div>
    );
}

function EntityGroup({ group }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="rounded-xl border border-zinc-200 dark:border-[#29382f] bg-white/60 dark:bg-white/[0.02]">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="cursor-pointer flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-colors"
            >
                <Icon
                    name={group.isPerson ? 'person' : 'account_balance'}
                    className="text-base text-zinc-500 dark:text-zinc-400"
                />
                <span className="flex-1 truncate">{group.name}</span>
                <span className="text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                    {group.items.length}
                </span>
                <Icon
                    name="expand_more"
                    className={`text-xl text-zinc-500 dark:text-zinc-400 transition-transform duration-300 ease-snappy ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>
            <Collapse open={open}>
                <div className="flex flex-col gap-3 px-3 pb-3">
                    {group.items.map((item) => (
                        <div key={item.key}>{item.element}</div>
                    ))}
                </div>
            </Collapse>
        </div>
    );
}
