import Icon from '@/components/Icon';
import SharedCard from '@/components/compartidos/SharedCard';
import SharedCardButton from '@/components/compartidos/SharedCardButton';
import StatusBadge from '@/components/compartidos/StatusBadge';
import { ExpenseStatus } from '@/utils/enums';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

export default function EmitidoCard({
    item,
    onEditar,
    onReintentar,
    onDescartar,
    onRetirar,
    loading,
}) {
    const isLoading = Boolean(loading);
    const loadingKind = loading?.kind ?? null;
    const isRejected = item.copy_status === ExpenseStatus.REJECTED;
    const isPending = item.copy_status === ExpenseStatus.PENDING_APPROVAL;
    const canRetry = item.can_retry !== false;
    const receiver = item.receiver_name ?? item.receiver_email ?? t('common.theOtherPerson');
    const showActions = isRejected || (isPending && onRetirar);

    return (
        <SharedCard
            kind="gasto"
            expenseType={item.type}
            title={item.name}
            status={<StatusBadge status={item.copy_status} />}
            date={item.created_at}
            subtitle={
                <>
                    {item.currency_type}{' '}
                    <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                        {Number(item.amount).toLocaleString(getIntlLocale())}
                    </span>
                    {Number(item.number_of_quotas) > 0 &&
                        t('shared.quotasSuffix', { count: Number(item.number_of_quotas) })}
                </>
            }
            actions={
                showActions && (
                    <>
                        <SharedCardButton
                            icon="edit"
                            label={t('compartidos.editExpense')}
                            disabled={isLoading}
                            onClick={() => onEditar(item)}
                        />
                        {isPending && (
                            <SharedCardButton
                                tone="danger"
                                icon="undo"
                                label={t('compartidos.withdrawExpense')}
                                loading={loadingKind === 'retirar'}
                                disabled={isLoading}
                                onClick={() => onRetirar(item)}
                            />
                        )}
                        {isRejected && (
                            <SharedCardButton
                                tone="danger"
                                icon="delete"
                                label={t('common.discard')}
                                loading={loadingKind === 'descartar'}
                                disabled={isLoading}
                                onClick={() => onDescartar(item)}
                            />
                        )}
                        {isRejected && canRetry && (
                            <SharedCardButton
                                tone="primary"
                                icon="refresh"
                                label={t('compartidos.retry')}
                                loading={loadingKind === 'reintentar'}
                                disabled={isLoading}
                                onClick={() => onReintentar(item.id)}
                            />
                        )}
                    </>
                )
            }
        >
            {item.copy_status === ExpenseStatus.ACTIVE && item.copy_entity_name && (
                <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                    <Icon name="check_circle" className="text-sm" />
                    {t('compartidos.assignedTo')} {item.copy_entity_name}
                </p>
            )}
            {isRejected && (
                <div className="rounded-md bg-red-50 px-2.5 py-1.5 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-300">
                    <p>
                        {receiver} {t('compartidos.rejectedThisExpense')}
                    </p>
                    {!canRetry && (
                        <p className="mt-0.5 text-red-600/80 dark:text-red-300/80">
                            {t('compartidos.theEntityIsNoLongerLinkedTo')}
                        </p>
                    )}
                </div>
            )}
        </SharedCard>
    );
}
