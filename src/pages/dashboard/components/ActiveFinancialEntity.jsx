import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon';
import ExpenseCard from '@/components/ExpenseCard';
import CopyButton from '@/components/CopyButton';
import { buildWhatsAppText } from '@/utils/build-whats-app-text';
import GroupBalance from '@/pages/dashboard/components/GroupBalance';
import Collapse from '@/components/Collapse';
import { useSettlementStore } from '@/store/use-settlement-store';
import { ExpenseType } from '@/utils/enums';
import EntityPendingBar, { PendingKind } from './EntityPendingBar';
import EntityPendingModal from './EntityPendingModal';
import { ENTITY_STARTS_COLLAPSED, pendingCountOf } from '../utils/dashboard-groups';
import { pendingApprovalLabel } from '../utils/pending-approval-text';
import { filteredCopyWarning, hiddenSummaryCount } from '../utils/copy-summary';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { t } from '@/i18n';

function EntityAvatar({ name, done }) {
    const initials =
        (name ?? '?')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase() ?? '')
            .join('') || '?';

    return (
        <div
            className={`flex items-center justify-center rounded-lg shrink-0 size-9 text-sm font-bold ${
                done ? 'bg-emerald-500/15 text-emerald-500' : 'bg-primary/15 text-primary'
            }`}
        >
            {initials}
        </div>
    );
}

function groupSettleLabel(items, settlementActive) {
    const hasEgreso = items.some((it) => it.type !== ExpenseType.INGRESO);
    const hasIngreso = items.some((it) => it.type === ExpenseType.INGRESO);

    if (settlementActive) {
        if (hasEgreso && hasIngreso) return t('dashboard.markPaymentsCollections');
        return hasIngreso ? t('dashboard.markCollections') : t('dashboard.markPayments');
    }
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
    const setExpensesChecked = useSettlementStore((s) => s.setExpensesChecked);

    const isPaidInSession = (it) => settlementActive && Boolean(checkedExpenses[String(it.id)]);
    const checkableItems = group.items.filter((it) => !it.is_postponed);
    const checkedInGroup = checkableItems.filter((it) => checkedExpenses[String(it.id)]).length;
    const allChecked = checkableItems.length > 0 && checkedInGroup === checkableItems.length;
    const entityDone = settlementActive && allChecked;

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
                entityDone
                    ? 'border-2 border-emerald-500/90 bg-emerald-500/4'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/3'
            }`}
        >
            <div
                className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 border-b ${
                    entityDone
                        ? 'border-emerald-500/20 bg-emerald-500/6'
                        : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/4'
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

                    <EntityAvatar name={group.name} done={entityDone} />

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
                        </div>
                    </div>
                </div>

                {count > 0 && (
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                        <CopyButton
                            size="sm"
                            title={t('dashboard.copyEntity', { name: group.name })}
                            getText={() =>
                                buildWhatsAppText(
                                    group,
                                    currency,
                                    preferredCurrency,
                                    rates,
                                    isPaidInSession,
                                )
                            }
                            onCopied={() => {
                                const warning = filteredCopyWarning(
                                    hiddenSummaryCount(
                                        groups.find((g) => g.id === group.id) ?? group,
                                        group,
                                    ),
                                );
                                if (warning) {
                                    useSnackbarStore.getState().show(warning, 'info', 'filter_alt');
                                }
                            }}
                        />
                        {entityDone ? (
                            <button
                                className="relative text-xs cursor-pointer font-bold leading-normal tracking-wide bg-primary/20 text-primary px-2.5 py-1.5 rounded-lg hover:bg-primary/30 transition-colors flex items-center disabled:cursor-wait"
                                disabled={groupBusy}
                                onClick={() => setExpensesChecked(group.items, group.name, false)}
                                type="button"
                            >
                                <span
                                    className={`flex items-center gap-1.5 ${groupBusy ? 'invisible' : ''}`}
                                >
                                    <Icon name="undo" className="text-sm" />
                                    {t('common.revert')}
                                </span>
                                {groupBusy && <ButtonSpinner />}
                            </button>
                        ) : (
                            <button
                                className={`relative text-xs cursor-pointer font-bold leading-normal tracking-wide bg-primary/20 text-primary px-3 py-1.5 rounded-md hover:bg-primary/30 transition-colors flex items-center shrink-0 disabled:cursor-wait ${
                                    settlementActive ? '' : 'opacity-50'
                                }`}
                                disabled={groupBusy}
                                title={
                                    settlementActive
                                        ? undefined
                                        : t('common.turnOnSettleModeToRecordPayments')
                                }
                                onClick={() => onOpenGroup?.(group)}
                                type="button"
                            >
                                <span className={groupBusy ? 'invisible' : ''}>
                                    {groupSettleLabel(group.items, settlementActive)}
                                </span>
                                {groupBusy && <ButtonSpinner />}
                            </button>
                        )}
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
