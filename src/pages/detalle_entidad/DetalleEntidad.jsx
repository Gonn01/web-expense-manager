import ChartsModal from '@/components/modals/ChartsModal';
import { useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import { TONES, movementStyle } from '@/utils/movement-styles';
import DateRangeFilter from '@/components/DateRangeFilter';
import { expenseFacets, filterExpenses } from '@/utils/expense-filters';
import ExpenseFiltersModal from '@/components/modals/ExpenseFiltersModal';
import NewExpenseModal from '@/components/modals/Expenses/NewExpense/NewExpenseModal';
import ConfirmInstallmentPaymentModal from '@/components/modals/ConfirmPaymentModal/ConfirmPaymentModal';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import ExpenseCard from '@/components/ExpenseCard';
import PendingResponsesSection from '@/components/compartidos/PendingResponsesSection';

import { TabHeader } from './components/TabHeader';
import ExpenseSearchBar from './components/ExpenseSearchBar';
import { ListContainer } from './components/ListContainer';
import GastoItem from './components/GastoItem';
import { StatCard } from './components/StatCard';
import EditEntityModal from './components/EditEntityModal';
import LinkUserDialog from './components/LinkUserDialog';
import { MERCADO_PAGO_URL } from '@/utils/mercado-pago';
import MercadoPagoAliasModal from './components/MercadoPagoAliasModal';
import ActionsMenu from '@/components/ActionsMenu';
import { useSnackbarStore } from '@/store/use-snackbar-store';

import { useEntidadUI } from './hooks/use-entidad-ui';
import Loader from '@/components/Loader';
import { useDialogStore } from '@/store/use-dialog-store';
import { ChipTipoGasto } from '@/components/ChipTipoGasto';
import { formatMoney } from '@/utils/FormatMoney';
import { Currency, MovementType } from '@/utils/enums';
import { buildWhatsAppText } from '@/utils/build-whats-app-text';
import { csvRowsFromActiveItems } from '@/utils/summary-csv';
import { exportSummaryCsv } from '@/components/ExportCsvButton';
import { useExchangeRates } from '@/hooks/use-exchange-rates';
import useAuth from '@/store/use-auth-store';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

export default function EntidadDetalle() {
    const {
        entity,
        counts,
        stats,
        loading,
        expenses,
        filteredCounts,
        history,
        facets,
        loadActiveExpenses,
        logRange,
        setLogRange,
        tab,
        setTab,
        openNewExpense,
        setOpenNewExpense,
        openEditEntity,
        setOpenEditEntity,
        onCreateExpense,
        loadingCreatingExpense,
        onUpdateEntity,
        loadingUpdatingEntity,
        openMercadoPagoAlias,
        setOpenMercadoPagoAlias,
        onSaveMercadoPagoAlias,
        savingMercadoPagoAlias,
        onVincular,
        onDesvincular,
        loadingVincular,
        navigate,
        onDeleteEntity,
        settleModalOpen,
        settleModalItem,
        openSettleModal,
        onConfirmSettle,
        setSettleModalOpen,
        loadingSettleIds,
        onRestaurarGasto,
        restoringIds,
        reanudarGasto,
        eliminarGastoPausado,
        shared,
        pendingResponses,
        reloadSilently,
        filters,
        query,
        searchQuery,
        setQuery,
        clearSearch,
        activeFiltersCount,
        openFilters,
        setOpenFilters,
        closeFilters,
        applyFilters,
    } = useEntidadUI();

    const [chartGastos, setChartGastos] = useState(null);
    const [linkDialog, setLinkDialog] = useState(null);

    const { user } = useAuth();
    const { rates } = useExchangeRates();
    const preferredCurrency = Object.values(Currency).includes(user?.preferred_currency)
        ? user.preferred_currency
        : Currency.ARS;

    const pendientes = useMemo(() => entity?.gastos_pendientes ?? [], [entity]);
    const visiblePending = useMemo(
        () => filterExpenses(pendientes, filters, searchQuery),
        [pendientes, filters, searchQuery],
    );

    const searchActive = query.trim() !== '' || activeFiltersCount > 0;
    const matchCounts = useMemo(
        () =>
            searchActive && filteredCounts
                ? { ...filteredCounts, pendientes: visiblePending.length }
                : null,
        [searchActive, filteredCounts, visiblePending],
    );
    const totalMatches = matchCounts
        ? Object.values(matchCounts).reduce((sum, count) => sum + count, 0)
        : 0;
    const totalExpenses =
        counts.activos +
        counts.finalizados +
        counts.eliminados +
        counts.pausados +
        pendientes.length;

    const emptyLabelFor = (key, label) => {
        const total = key === 'pendientes' ? pendientes.length : counts[key];
        return total === 0 && !searchActive ? label : t('detalleEntidad.noExpensesMatchSearch');
    };

    if (loading) return <Loader />;

    if (!entity) {
        return (
            <div className="text-center p-10 text-red-500">
                {t('detalleEntidad.entityNotFound')}
            </div>
        );
    }

    const counterparty =
        entity.linked_user_name || entity.linked_user_email || t('people.otherPerson');
    const isLinked = !!entity.linked_user_id;
    const receivedPending = pendingResponses.recibidos.length;
    const showSearchBar = tab !== 'log' && (totalExpenses > 0 || searchActive);

    const confirmDeleteEntity = () =>
        useDialogStore.getState().confirm({
            title: t('common.deleteEntity'),
            message:
                t('entity.deleteBase') +
                (isLinked ? t('entity.deleteLinked', { name: counterparty }) : '') +
                t('entity.deleteRestore'),
            tone: 'error',
            confirmLabel: t('common.delete'),
            onConfirm: onDeleteEntity,
        });

    const openCharts = async () => {
        try {
            setChartGastos(await loadActiveExpenses());
        } catch (err) {
            console.error('Error cargando los gastos activos', err);
        }
    };

    const copySummary = async () => {
        let items;
        try {
            items = await loadActiveExpenses();
        } catch (err) {
            console.error('Error cargando los gastos activos', err);
            return;
        }
        try {
            await navigator.clipboard.writeText(
                buildWhatsAppText(
                    { id: entity.id, name: entity.name, items },
                    null,
                    preferredCurrency,
                    rates,
                ),
            );
            useSnackbarStore
                .getState()
                .show(t('detalleEntidad.summaryCopiedToClipboard'), 'success');
        } catch {
            useSnackbarStore.getState().show(t('common.couldnTCopyToClipboard'), 'error');
        }
    };

    const exportCsv = async () => {
        let items;
        try {
            items = await loadActiveExpenses();
        } catch (err) {
            console.error('Error cargando los gastos activos', err);
            return;
        }
        exportSummaryCsv(entity.name, csvRowsFromActiveItems(items));
    };

    const mercadoPagoAlias = entity.mercado_pago_alias;

    const transferWithMercadoPago = async () => {
        const snackbar = useSnackbarStore.getState();
        try {
            await navigator.clipboard.writeText(mercadoPagoAlias);
        } catch {
            snackbar.show(t('common.couldnTCopyToClipboard'), 'error');
            return;
        }
        snackbar.show(t('detalleEntidad.mercadoPagoAliasCopied'), 'success');
        window.open(MERCADO_PAGO_URL, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-3xl sm:text-4xl font-black dark:text-white break-words min-w-0">
                    {entity.name}
                </h1>
                <div className="flex items-center gap-3 ml-auto">
                    <button
                        className="flex h-10 items-center gap-2 bg-primary/20 hover:bg-primary/30 px-4 rounded-lg text-primary font-bold cursor-pointer"
                        onClick={() => setOpenNewExpense(true)}
                    >
                        <Icon name="add" /> {t('detalleEntidad.createExpense')}
                    </button>
                    <ActionsMenu
                        label={t('detalleEntidad.entityOptions')}
                        items={[
                            {
                                icon: 'bar_chart',
                                label: t('common.viewCharts'),
                                onClick: openCharts,
                            },
                            {
                                icon: 'content_copy',
                                label: t('detalleEntidad.copySummary'),
                                onClick: copySummary,
                            },
                            mercadoPagoAlias && {
                                icon: 'open_in_new',
                                label: t('detalleEntidad.mercadoPagoTransfer'),
                                onClick: transferWithMercadoPago,
                            },
                            {
                                icon: 'download',
                                label: t('csv.exportCsv'),
                                onClick: exportCsv,
                            },
                            {
                                icon: 'edit',
                                label: t('detalleEntidad.editEntity2'),
                                onClick: () => setOpenEditEntity(true),
                            },
                            {
                                icon: 'account_balance_wallet',
                                label: mercadoPagoAlias
                                    ? t('detalleEntidad.mercadoPagoEditAlias')
                                    : t('detalleEntidad.mercadoPagoAddAlias'),
                                onClick: () => setOpenMercadoPagoAlias(true),
                            },
                            isLinked
                                ? {
                                      icon: 'link_off',
                                      label: t('entity.unlinkName', { name: counterparty }),
                                      disabled: loadingVincular,
                                      tone: 'danger',
                                      onClick: () => setLinkDialog('unlink'),
                                  }
                                : {
                                      icon: 'person_add',
                                      label: t('detalleEntidad.linkUser'),
                                      disabled: loadingVincular,
                                      onClick: () => setLinkDialog('link'),
                                  },
                            {
                                icon: 'delete',
                                label: t('common.deleteEntity'),
                                tone: 'danger',
                                onClick: confirmDeleteEntity,
                            },
                        ]}
                    />
                </div>
            </div>

            <LinkUserDialog
                entity={entity}
                dialog={linkDialog}
                onClose={() => setLinkDialog(null)}
                onVincular={onVincular}
                onDesvincular={onDesvincular}
                loading={loadingVincular}
            />

            {openMercadoPagoAlias && (
                <MercadoPagoAliasModal
                    initialAlias={entity.mercado_pago_alias}
                    onClose={() => setOpenMercadoPagoAlias(false)}
                    onSave={onSaveMercadoPagoAlias}
                    saving={savingMercadoPagoAlias}
                />
            )}

            {stats.pending > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                    <StatCard
                        label={t('entity.awaitingApprovalBy', { name: counterparty })}
                        value={stats.pending}
                        onClick={() => setTab('pendientes')}
                    />
                </div>
            )}

            {receivedPending > 0 && (
                <button
                    type="button"
                    onClick={() => setTab('pendientes')}
                    className="mb-3 flex w-full items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5 text-left text-sm font-medium text-emerald-800 dark:text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                >
                    <Icon name="priority_high" className="text-base" />
                    <span className="flex-1">
                        {t('entity.receivedPendingBanner', {
                            count: receivedPending,
                            name: counterparty,
                        })}
                    </span>
                    <Icon name="chevron_right" className="text-base" />
                </button>
            )}

            {stats.pending > 0 && (
                <button
                    type="button"
                    onClick={() => setTab('pendientes')}
                    className="mb-6 flex w-full items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-left text-sm font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
                >
                    <Icon name="hourglass_empty" className="text-base" />
                    <span className="flex-1">
                        {t('entity.pendingBanner', { count: stats.pending, name: counterparty })}
                    </span>
                    <Icon name="chevron_right" className="text-base" />
                </button>
            )}

            {showSearchBar && (
                <ExpenseSearchBar
                    query={query}
                    onQueryChange={setQuery}
                    activeFiltersCount={activeFiltersCount}
                    onOpenFilters={() => setOpenFilters(true)}
                    active={searchActive}
                    totalMatches={totalMatches}
                    onClear={clearSearch}
                />
            )}

            <TabHeader
                tab={tab}
                setTab={setTab}
                pendingCount={stats.pending + receivedPending}
                matchCounts={matchCounts}
            />

            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-2 pb-4">
                {tab === 'activos' && (
                    <ListContainer
                        loading={expenses.activos.loading}
                        list={expenses.activos}
                        empty={expenses.activos.items.length === 0}
                        emptyLabel={emptyLabelFor('activos', t('detalleEntidad.noActiveExpenses'))}
                    >
                        {expenses.activos.items.map((g) => (
                            <ExpenseCard
                                counterpartyName={counterparty}
                                key={g.id}
                                gasto={g}
                                loading={loadingSettleIds.has(g.id)}
                                onClick={() => navigate(`/app/gastos/${g.id}`)}
                                onSettleClick={() => openSettleModal(g)}
                            />
                        ))}
                    </ListContainer>
                )}

                {tab === 'finalizados' && (
                    <ListContainer
                        loading={expenses.finalizados.loading}
                        list={expenses.finalizados}
                        empty={expenses.finalizados.items.length === 0}
                        emptyLabel={emptyLabelFor(
                            'finalizados',
                            t('detalleEntidad.noFinishedExpenses'),
                        )}
                    >
                        {expenses.finalizados.items.map((g) => (
                            <GastoItem
                                key={g.id}
                                gasto={g}
                                variant="finalizado"
                                onClick={() => navigate(`/app/gastos/${g.id}`)}
                            />
                        ))}
                    </ListContainer>
                )}

                {tab === 'pendientes' && (
                    <div className="flex flex-col gap-4">
                        <PendingResponsesSection
                            shared={shared}
                            responses={pendingResponses}
                            onResolved={reloadSilently}
                        />
                        {(stats.pending > 0 || receivedPending === 0) && (
                            <ListContainer
                                empty={visiblePending.length === 0}
                                emptyLabel={emptyLabelFor(
                                    'pendientes',
                                    t('detalleEntidad.noPendingExpenses'),
                                )}
                            >
                                <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
                                    {t('entity.pendingExplain', { name: counterparty })}
                                </p>
                                {[...visiblePending]
                                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                                    .map((g) => (
                                        <ExpenseCard
                                            counterpartyName={counterparty}
                                            key={g.id}
                                            gasto={g}
                                            onClick={() => navigate(`/app/gastos/${g.id}`)}
                                        />
                                    ))}
                            </ListContainer>
                        )}
                    </div>
                )}

                {tab === 'pausados' && (
                    <ListContainer
                        loading={expenses.pausados.loading}
                        list={expenses.pausados}
                        empty={expenses.pausados.items.length === 0}
                        emptyLabel={emptyLabelFor(
                            'pausados',
                            t('detalleEntidad.thereAreNoPausedExpensesInThis'),
                        )}
                    >
                        {expenses.pausados.items.map((g) => (
                            <PausedGastoRow
                                key={g.id}
                                gasto={g}
                                onResume={async () => {
                                    const result = await reanudarGasto(g.id);
                                    useSnackbarStore.getState().show(
                                        result?.requested
                                            ? t('common.resumeRequestSent', {
                                                  name:
                                                      g.paused_counterparty_name ??
                                                      t('people.otherPerson'),
                                              })
                                            : t('common.expenseResumed'),
                                        'success',
                                        result?.requested ? 'pending_actions' : 'play_circle',
                                    );
                                }}
                                onDelete={() => eliminarGastoPausado(g)}
                            />
                        ))}
                    </ListContainer>
                )}

                {tab === 'eliminados' && (
                    <ListContainer
                        loading={expenses.eliminados.loading}
                        list={expenses.eliminados}
                        empty={expenses.eliminados.items.length === 0}
                        emptyLabel={emptyLabelFor(
                            'eliminados',
                            t('detalleEntidad.thereAreNoDeletedExpensesInThis'),
                        )}
                    >
                        {expenses.eliminados.items.map((g) => (
                            <DeletedGastoRow
                                key={g.id}
                                gasto={g}
                                restoring={restoringIds.has(g.id)}
                                onRestore={() => onRestaurarGasto(g.id)}
                            />
                        ))}
                    </ListContainer>
                )}

                {tab === 'log' && (
                    <div className="flex flex-col gap-3">
                        <DateRangeFilter
                            from={logRange.from}
                            to={logRange.to}
                            onChange={setLogRange}
                        />
                        <ListContainer
                            loading={history.loading}
                            list={history}
                            empty={history.items.length === 0}
                            emptyLabel={
                                logRange.from || logRange.to
                                    ? t('detalleEntidad.noRecordsInThatDateRange')
                                    : t('detalleEntidad.noRecords')
                            }
                        >
                            {history.items.map((l) => (
                                <MovementRow key={l.id} mov={l} />
                            ))}
                        </ListContainer>
                    </div>
                )}
            </div>

            <ConfirmInstallmentPaymentModal
                open={settleModalOpen}
                entityName={entity?.name ?? ''}
                items={settleModalItem ? [settleModalItem] : []}
                onCancel={() => setSettleModalOpen(false)}
                onConfirm={onConfirmSettle}
                loading={Boolean(settleModalItem && loadingSettleIds.has(settleModalItem.id))}
                settlementActive={false}
                allowComment
            />
            {openEditEntity && (
                <EditEntityModal
                    open={openEditEntity}
                    entity={entity}
                    onClose={() => setOpenEditEntity(false)}
                    onSave={onUpdateEntity}
                    saving={loadingUpdatingEntity}
                    onVincular={onVincular}
                    onDesvincular={onDesvincular}
                    loadingVincular={loadingVincular}
                />
            )}

            {openNewExpense && (
                <NewExpenseModal
                    defaultEntityId={entity.id}
                    onClose={() => setOpenNewExpense(false)}
                    onSave={onCreateExpense}
                    saving={loadingCreatingExpense}
                />
            )}

            {openFilters && showSearchBar && (
                <ExpenseFiltersModal
                    facets={facets ?? expenseFacets(pendientes)}
                    filters={filters}
                    onApply={applyFilters}
                    onClose={closeFilters}
                />
            )}

            {chartGastos && (
                <ChartsModal
                    gastos={chartGastos}
                    entityId={entity.id}
                    entityName={entity.name}
                    onClose={() => setChartGastos(null)}
                />
            )}
        </div>
    );
}

const MOVEMENT_LABELS = {
    [MovementType.CREATION]: t('common.entityCreated'),
    [MovementType.PURCHASE_CREATED]: t('common.expenseCreated'),
    [MovementType.EDITED]: t('detalleEntidad.edited'),
    [MovementType.DELETE]: t('common.expenseDeleted'),
    [MovementType.RESTORE]: t('common.expenseRestored'),
    [MovementType.PAUSED]: t('common.expensePaused'),
    [MovementType.RESUMED]: t('common.expenseResumed'),
    [MovementType.LINK]: t('detalleEntidad.userLinked'),
    [MovementType.UNLINK]: t('detalleEntidad.userUnlinked'),
    [MovementType.ENTITY_DELETED]: t('detalleEntidad.entityDeleted'),
    [MovementType.ENTITY_RESTORED]: t('detalleEntidad.entityRestored'),
    [MovementType.POSTPONED]: t('detalleEntidad.postponementAdded'),
    [MovementType.UNPOSTPONED]: t('common.postponementRemoved'),
    [MovementType.PAYMENT]: t('common.payment'),
    [MovementType.REFUND]: t('detalleEntidad.refund'),
    [MovementType.PENDING_PAYMENT]: t('detalleEntidad.pendingPayment'),
    [MovementType.PAYMENT_REJECTED]: t('common.paymentRejected'),
    [MovementType.PAYMENT_WITHDRAWN]: t('common.paymentWithdrawn'),
};

function MovementRow({ mov }) {
    const style = movementStyle(mov.movement_type);
    const meta = { ...style, label: MOVEMENT_LABELS[mov.movement_type] ?? mov.movement_type };
    const tone = TONES[style.tone];

    return (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3 py-3">
            <div className="flex items-start gap-3 min-w-0">
                <span
                    className={`shrink-0 flex items-center justify-center size-8 rounded-full ${tone.badge}`}
                >
                    <Icon name={meta.icon} className="text-lg" />
                </span>
                <div className="min-w-0 pt-0.5">
                    <p className="text-sm text-zinc-700 dark:text-zinc-200">{meta.label}</p>
                    {mov.detail && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 break-words">
                            {mov.detail}
                        </p>
                    )}
                </div>
            </div>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0 pl-11 sm:pl-0">
                {new Date(mov.created_at).toLocaleString(getIntlLocale())}
            </span>
        </div>
    );
}

function GastoRowSummary({ gasto }) {
    return (
        <div className="flex items-center gap-3 min-w-0">
            <ChipTipoGasto fijo={gasto.fixed_expense} tipo={gasto.type} column={true} />
            <div className="min-w-0">
                <p className="font-medium text-zinc-900 dark:text-white truncate">{gasto.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {formatMoney(gasto.amount, gasto.currency_type)} · {gasto.currency_type}
                    {gasto.status !== 'ACTIVE' ? ` · ${gasto.status}` : ''}
                </p>
            </div>
        </div>
    );
}

function PausedGastoRow({ gasto, onResume, onDelete }) {
    const counterparty = gasto.paused_counterparty_name;
    const resumeRequest = gasto.pending_resume_request;

    const confirmResume = () =>
        useDialogStore.getState().confirm({
            title: t('detalleEntidad.resumeExpense'),
            message: counterparty
                ? t('entity.resumeSharedExpenseMessage', { name: gasto.name, counterparty })
                : t('entity.resumeExpenseMessage', { name: gasto.name }),
            tone: 'primary',
            confirmLabel: t('common.resume'),
            onConfirm: onResume,
        });

    const confirmDelete = () =>
        useDialogStore.getState().confirm({
            title: t('detalleEntidad.deletePausedExpense'),
            message:
                gasto.can_restore === false
                    ? t('entity.deletePausedNotRestorableMessage', { name: gasto.name })
                    : t('entity.deletePausedExpenseMessage', { name: gasto.name }),
            tone: 'error',
            confirmLabel: t('common.delete'),
            onConfirm: onDelete,
        });

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 px-2">
            <div className="min-w-0 flex flex-col gap-1">
                <GastoRowSummary gasto={gasto} />
                {counterparty && (
                    <p className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <Icon name="group" className="text-sm" />
                        {t('entity.pausedSharedWith', { name: counterparty })}
                    </p>
                )}
                {resumeRequest && (
                    <p className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <Icon name="pending_actions" className="text-sm" />
                        {resumeRequest.requested_by_me
                            ? t('entity.waitingResumeApproval', {
                                  name: counterparty ?? t('people.otherPerson'),
                              })
                            : t('entity.resumeRequestedByName', {
                                  name: counterparty ?? t('people.otherPerson'),
                              })}
                    </p>
                )}
            </div>

            <div className="shrink-0 ml-auto flex items-center gap-2">
                <button
                    type="button"
                    onClick={confirmDelete}
                    title={t('common.delete')}
                    aria-label={t('common.delete')}
                    className="flex items-center justify-center size-9 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                    <Icon name="delete" className="text-base" />
                </button>
                {!resumeRequest && (
                    <button
                        type="button"
                        onClick={confirmResume}
                        className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                        <Icon name="play_arrow" className="text-base" />
                        {t('common.resume')}
                    </button>
                )}
            </div>
        </div>
    );
}

function DeletedGastoRow({ gasto, restoring, onRestore }) {
    const [confirmOpen, setConfirmOpen] = useState(false);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 px-2">
            <GastoRowSummary gasto={gasto} />

            {gasto.can_restore === false ? (
                <span className="shrink-0 ml-auto flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                    <Icon name="lock" className="text-base" />
                    {t('entity.notRestorable')}
                </span>
            ) : (
                <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    disabled={restoring}
                    className="shrink-0 ml-auto flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                    <Icon
                        name={restoring ? 'progress_activity' : 'restore_from_trash'}
                        className={`text-base ${restoring ? 'animate-spin' : ''}`}
                    />
                    {t('common.restore')}
                </button>
            )}

            <ConfirmDeleteModal
                open={confirmOpen}
                title={t('detalleEntidad.restoreExpense')}
                message={
                    gasto.is_postponed
                        ? `${t('entity.restoreExpenseMessage', { name: gasto.name })} ${t('entity.restoreUnpostponed')}`
                        : t('entity.restoreExpenseMessage', { name: gasto.name })
                }
                confirmLabel={t('common.restore')}
                cancelLabel={t('common.cancel')}
                tone="primary"
                loading={restoring}
                onConfirm={async () => {
                    try {
                        await onRestore();
                    } finally {
                        setConfirmOpen(false);
                    }
                }}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}
