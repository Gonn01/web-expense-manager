import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon';
import ExpenseCard from '@/components/ExpenseCard';
import { exportSummaryExcel } from '@/components/ExportExcelButton';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { summaryRowsFromGroups } from '@/utils/summary-xlsx';
import { buildWhatsAppText } from '@/utils/build-whats-app-text';
import GroupBalance from './GroupBalance';
import Collapse from '@/components/Collapse';
import { useSettlementStore } from '@/store/use-settlement-store';
import { ExpenseType } from '@/utils/enums';
import EntityPendingBar, { PendingKind } from './EntityPendingBar';
import EntityPendingModal from './EntityPendingModal';
import {
    ENTITY_STARTS_COLLAPSED,
    allMarked,
    entityDecisionOf,
    pendingCountOf,
} from '../utils/dashboard-groups';
import { pendingApprovalLabel } from '../utils/pending-approval-text';
import { filteredCopyWarning, hiddenSummaryCount } from '../utils/copy-summary';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { formatMoney } from '@/utils/format-money';
import { getIntlLocale, t } from '@/i18n';
import EntityAvatar from './EntityAvatar';
import PartialPaymentModal from './PartialPaymentModal';
import SplitButton from './SplitButton';
import { partialPaymentSummary, partialPaymentTotals } from '../utils/partial-payment';

const CARD_TONES = {
    marked: 'border-2 border-emerald-500/90 bg-emerald-500/4',
    postponed: 'border-2 border-sky-500/90 bg-sky-500/4',
    mixed: 'border-mixed-decision bg-white dark:bg-white/3',
};

const HEADER_TONES = {
    marked: 'border-emerald-500/20 bg-emerald-500/6',
    postponed: 'border-sky-500/20 bg-sky-500/6',
    mixed: 'border-slate-200 dark:border-white/10 bg-linear-to-r from-emerald-500/8 to-sky-500/8',
};

function groupSettleLabel(items, settlementActive) {
    const hasEgreso = items.some((it) => it.type !== ExpenseType.INGRESO);
    const hasIngreso = items.some((it) => it.type === ExpenseType.INGRESO);

    if (settlementActive) return t('common.mark');
    if (hasEgreso && hasIngreso) return t('dashboard.payCollect');
    return hasIngreso ? t('dashboard.collect') : t('dashboard.pay');
}

export default function ActiveFinancialEntity({
    group,
    groups,
    currency,
    preferredCurrency,
    rates,
    loadingIds,
    onOpenGroup,
    onItemClick,
    onSettleClick,
    onTogglePostpone,
    onToggleFavoriteGasto,
    onToggleFavoriteEntity,
    busyKeys,
    sharedPending,
    shared,
    onSharedResolved,
}) {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(ENTITY_STARTS_COLLAPSED);

    const settlementActive = useSettlementStore((s) => s.active);
    const checkedExpenses = useSettlementStore((s) => s.checkedExpenses);
    const revertEntity = useSettlementStore((s) => s.revertEntity);

    const isPaidInSession = (it) => settlementActive && Boolean(checkedExpenses[String(it.id)]);
    const fullGroup = groups?.find((g) => g.id === group.id) ?? group;
    const decision = settlementActive ? entityDecisionOf(fullGroup.items, checkedExpenses) : null;
    const entityDone = decision === 'marked' || decision === 'mixed';
    const postponedCount = fullGroup.items.filter((it) => it.is_postponed).length;
    const visibleDone = settlementActive && allMarked(group.items, checkedExpenses);

    const partials = useSettlementStore((s) => s.partials);
    const setPartial = useSettlementStore((s) => s.setPartial);
    const linked = useEntitiesStore((s) =>
        s.entities.some((e) => String(e.id) === String(group.id) && e.linked_user_id != null),
    );
    const [partialOpen, setPartialOpen] = useState(false);
    const partialTotals = settlementActive
        ? partialPaymentTotals(fullGroup.items, checkedExpenses)
        : [];
    const partialOf = (currency) =>
        partials.find((p) => p.entity_id === Number(group.id) && p.currency === currency) ?? null;
    const partialLines = partialTotals
        .map((it) => ({
            currency: it.currency,
            summary: partialPaymentSummary(it.total, partialOf(it.currency)),
        }))
        .filter((it) => it.summary);
    const canPayPartially = settlementActive && partialTotals.length > 0 && !linked;
    const partialHint = linked
        ? t('partialPayment.linkedUnavailable')
        : !settlementActive
          ? t('partialPayment.needsSession')
          : partialTotals.length === 0
            ? t('partialPayment.nothingToPay')
            : t('partialPayment.open');
    const hasPartial = settlementActive && partials.some((p) => p.entity_id === Number(group.id));
    const showRevert = entityDone || visibleDone || hasPartial;

    const warnIfFiltered = () => {
        const warning = filteredCopyWarning(hiddenSummaryCount(fullGroup, group));
        if (warning) useSnackbarStore.getState().show(warning, 'info', 'filter_alt');
    };
    const { copied, copy: copySummary } = useCopyToClipboard(
        () => buildWhatsAppText(group, currency, preferredCurrency, rates, isPaidInSession),
        warnIfFiltered,
    );
    const exportExcel = () => {
        exportSummaryExcel(group.name, summaryRowsFromGroups([group], { includePostponed: true }));
        warnIfFiltered();
    };

    const pendingIds = useSettlementStore((s) => s.pendingIds);
    const favoriteBusy = Boolean(busyKeys?.has(`favEntidad:${group.id}`));
    const groupBusy = group.items.some((it) => loadingIds?.has(it.id) || pendingIds[String(it.id)]);

    const count = group.items.length;
    const pendingCount = pendingCountOf(group);
    const received = sharedPending?.received ?? NO_SHARED;
    const sent = sharedPending?.sent ?? NO_SHARED;
    const theirsCount = pendingCount || sent.length;
    const hasPending = received.length > 0 || theirsCount > 0;
    const [pendingModal, setPendingModal] = useState(null);
    const closePendingModal = useCallback(() => setPendingModal(null), []);
    const counterparty =
        sent[0]?.receiver_name ?? sent[0]?.receiver_email ?? t('people.otherPerson');

    return (
        <div
            className={`shrink-0 rounded-xl shadow-sm overflow-hidden transition-colors ${
                CARD_TONES[decision] ??
                'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/3'
            }`}
        >
            <div
                className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 border-b ${
                    HEADER_TONES[decision] ??
                    'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/4'
                }`}
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        className="shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        aria-label={
                            collapsed ? t('dashboard.expandEntity') : t('dashboard.collapseEntity')
                        }
                    >
                        <Icon
                            name="expand_more"
                            className={`text-xl transition-transform duration-300 ease-snappy ${
                                collapsed ? '-rotate-90' : ''
                            }`}
                        />
                    </button>

                    {onToggleFavoriteEntity && (
                        <button
                            type="button"
                            aria-label={
                                group.is_favorite
                                    ? t('common.removeEntityFromFavorites')
                                    : t('common.markEntityAsFavorite')
                            }
                            title={
                                group.is_favorite
                                    ? t('common.removeFromFavorites')
                                    : t('common.markAsFavorite')
                            }
                            disabled={favoriteBusy}
                            onClick={() => onToggleFavoriteEntity(group.id, !group.is_favorite)}
                            className={`relative shrink-0 cursor-pointer transition-colors disabled:cursor-wait ${
                                group.is_favorite
                                    ? 'text-amber-400 hover:text-amber-500'
                                    : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
                            }`}
                        >
                            <Icon
                                name="star"
                                className={`text-xl ${favoriteBusy ? 'invisible' : ''}`}
                                filled={group.is_favorite}
                            />
                            {favoriteBusy && (
                                <span className="absolute inset-0 flex items-center justify-center">
                                    <span className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                                </span>
                            )}
                        </button>
                    )}

                    <EntityAvatar name={group.name} decision={decision} />

                    <div className="flex flex-col gap-0.5 min-w-0">
                        <button
                            type="button"
                            className="text-left text-base font-bold text-slate-800 dark:text-slate-100 cursor-pointer hover:underline truncate"
                            onClick={() => navigate(`/app/entidades/${group.id}`)}
                        >
                            {group.name}
                        </button>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                            <Icon name="receipt_long" className="text-sm" />
                            <span>{t('entity.activeExpenses', { count })}</span>
                            {received.length > 0 && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <span className="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                                        <Icon name="inbox" className="text-sm" />
                                        {t('dashboard.toRespond', { count: received.length })}
                                    </span>
                                </>
                            )}
                            {pendingCount > 0 && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <span className="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                                        <Icon name="hourglass_top" className="text-sm" />
                                        {pendingApprovalLabel(pendingCount)}
                                    </span>
                                </>
                            )}
                            {count > 0 && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <GroupBalance
                                        items={group.items}
                                        preferredCurrency={preferredCurrency}
                                        rates={rates}
                                        isPaid={isPaidInSession}
                                    />
                                </>
                            )}
                            {entityDone && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <span className="font-semibold text-emerald-500">
                                        {t('dashboard.paidInThisSession')}
                                    </span>
                                </>
                            )}
                            {(decision === 'postponed' || decision === 'mixed') && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <span className="flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400">
                                        <Icon name="schedule" className="text-sm" />
                                        {t('dashboard.postponedCount', { count: postponedCount })}
                                    </span>
                                </>
                            )}
                        </div>
                        {partialLines.map(({ currency: cur, summary }) => (
                            <p
                                key={cur}
                                className={`flex items-center gap-1 text-xs font-semibold ${
                                    summary.covered
                                        ? 'text-amber-700 dark:text-amber-400'
                                        : 'text-sky-700 dark:text-sky-400'
                                }`}
                            >
                                <Icon name="price_change" className="text-sm" />
                                {summary.covered
                                    ? t('partialPayment.covered', {
                                          paid: formatMoney(summary.paid, cur),
                                      })
                                    : t('partialPayment.cardSummary', {
                                          paid: formatMoney(summary.paid, cur),
                                          total: formatMoney(summary.total, cur),
                                          remainder: formatMoney(summary.remainder, cur),
                                      })}
                            </p>
                        ))}
                    </div>
                </div>

                {count > 0 && (
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                        <SplitButton
                            onClick={copySummary}
                            title={t('dashboard.copyEntity', { name: group.name })}
                            menuLabel={t('dashboard.moreSummaryActions')}
                            items={[
                                {
                                    key: 'excel',
                                    icon: 'download',
                                    label: t('export.exportAsExcel'),
                                    onClick: exportExcel,
                                },
                            ]}
                        >
                            <Icon name={copied ? 'check' : 'content_copy'} className="text-sm" />
                            {copied ? t('common.copied') : t('common.copy')}
                        </SplitButton>
                        <SplitButton
                            onClick={
                                showRevert
                                    ? () =>
                                          revertEntity(
                                              group.id,
                                              hasPartial ? fullGroup.items : group.items,
                                          )
                                    : () => onOpenGroup?.(group)
                            }
                            disabled={groupBusy}
                            dimmed={!showRevert && !settlementActive}
                            title={
                                showRevert || settlementActive
                                    ? undefined
                                    : t('common.turnOnSettleModeToRecordPayments')
                            }
                            menuLabel={t('dashboard.moreSettleActions')}
                            items={[
                                !showRevert && {
                                    key: 'partial',
                                    icon: 'price_change',
                                    label: t('partialPayment.button'),
                                    hint: partialHint,
                                    disabled: !canPayPartially,
                                    onClick: () => setPartialOpen(true),
                                },
                            ]}
                        >
                            <span
                                className={`flex items-center gap-1.5 ${groupBusy ? 'invisible' : ''}`}
                            >
                                {showRevert && <Icon name="undo" className="text-sm" />}
                                {showRevert
                                    ? t('common.revert')
                                    : groupSettleLabel(group.items, settlementActive)}
                            </span>
                            {groupBusy && <ButtonSpinner />}
                        </SplitButton>
                    </div>
                )}
            </div>

            <Collapse open={!collapsed}>
                <EntityPendingBar
                    yoursCount={received.length}
                    theirsCount={theirsCount}
                    counterparty={counterparty}
                    onViewMore={setPendingModal}
                />
                {count === 0 && hasPending ? null : count === 0 ? (
                    <p className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500">
                        {t('dashboard.noExpensesMatchTheFilter')}
                    </p>
                ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-white/5 px-0.5 sm:px-1.5 py-1.5">
                        {group.items.map((it) => (
                            <li key={it.id} className="py-2 first:pt-0 last:pb-0">
                                <ExpenseCard
                                    gasto={it}
                                    settlementEnabled
                                    loading={loadingIds?.has(it.id)}
                                    postponeBusy={Boolean(busyKeys?.has(`postpone:${it.id}`))}
                                    favoriteBusy={Boolean(busyKeys?.has(`favGasto:${it.id}`))}
                                    onClick={() => onItemClick?.(it)}
                                    onSettleClick={() => onSettleClick?.(group, it)}
                                    onTogglePostpone={
                                        onTogglePostpone
                                            ? () => onTogglePostpone(it.id, !it.is_postponed)
                                            : undefined
                                    }
                                    onToggleFavorite={
                                        onToggleFavoriteGasto
                                            ? () => onToggleFavoriteGasto(it.id, !it.is_favorite)
                                            : undefined
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </Collapse>

            {partialOpen && canPayPartially && (
                <PartialPaymentModal
                    entityName={group.name}
                    totals={partialTotals}
                    partialOf={partialOf}
                    defaultName={t('partialPayment.defaultName', {
                        entity: group.name,
                        month: new Date().toLocaleDateString(getIntlLocale(), {
                            month: 'long',
                            year: 'numeric',
                        }),
                    })}
                    onSave={({ currency: cur, amount, name }) =>
                        setPartial({ entityId: Number(group.id), currency: cur, amount, name })
                    }
                    onRemove={(cur) =>
                        setPartial({ entityId: Number(group.id), currency: cur, amount: null })
                    }
                    onClose={() => setPartialOpen(false)}
                />
            )}

            {pendingModal && (
                <EntityPendingModal
                    kind={pendingModal}
                    entityId={group.id}
                    entityName={group.name}
                    items={pendingModal === PendingKind.YOURS ? received : sent}
                    shared={shared}
                    onResolved={onSharedResolved}
                    onClose={closePendingModal}
                />
            )}
        </div>
    );
}

const NO_SHARED = [];

function ButtonSpinner() {
    return (
        <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </span>
    );
}
