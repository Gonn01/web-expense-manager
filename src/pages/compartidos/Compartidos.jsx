import { useCompartidos } from '@/hooks/use-compartidos';
import { useCompartidosUI } from './hooks/use-compartidos-ui';
import RecibidoCard from '@/components/compartidos/RecibidoCard';
import EmitidoCard from './components/EmitidoCard';
import PagoCompartidoCard from '@/components/compartidos/PagoCompartidoCard';
import ReversionCard from '@/components/compartidos/ReversionCard';
import EdicionCard from '@/components/compartidos/EdicionCard';
import AprobarModal from '@/components/compartidos/AprobarModal';
import DescartarModal from './components/DescartarModal';
import NewExpenseModal from '@/components/modals/Expenses/NewExpense/NewExpenseModal';
import Loader from '@/components/Loader';
import Icon from '@/components/Icon';
import InfoTooltip from '@/components/InfoTooltip';
import useAuth from '@/store/use-auth-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import {
    edicionGroup,
    emitidoGroup,
    onlyEntity,
    pagoGroup,
    recibidoGroup,
    reversionGroup,
} from './utils/group-by-entity';
import { countPagosByPurchase } from '@/utils/compartidos-pending';
import { t } from '@/i18n';
import EmptyState from './components/EmptyState';
import SubSection from './components/SubSection';
import { ExpenseStatus } from '@/utils/enums';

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
    const {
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
        handleCreateExpense,
    } = useCompartidosUI({ aprobar, rechazar, descartar, crearGasto });
    const { user } = useAuth();
    const entities = useEntitiesStore((s) => s.entities);
    const actionFor = (key) => loadingActions.find((action) => action.id === key);

    const recibidosPendientes = compartidos.recibidos.filter(
        (r) => r.status === ExpenseStatus.PENDING_APPROVAL,
    );
    const recibidosRechazados = compartidos.recibidos.filter(
        (r) => r.status === ExpenseStatus.REJECTED,
    );
    const emitidosPendientes = compartidos.emitidos.filter(
        (e) => e.copy_status === ExpenseStatus.PENDING_APPROVAL,
    );
    const emitidosRechazados = compartidos.emitidos.filter(
        (e) => e.copy_status === ExpenseStatus.REJECTED,
    );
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
