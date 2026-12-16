import Icon from '@/components/Icon';
import StatusBadge from './StatusBadge';
import SharedCard from './SharedCard';
import SharedCardButton from './SharedCardButton';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';
import { ExpenseStatus } from '@/utils/enums';
import { receivedPaidQuotas } from '@/utils/received-paid-quotas';

export default function RecibidoCard({ item, onAprobar, onRechazar, loading }) {
    const isLoading = Boolean(loading);
    const loadingKind = loading?.kind ?? null;
    const isPending = item.status === ExpenseStatus.PENDING_APPROVAL;
    const paidQuotas = receivedPaidQuotas(item);

    return (
        <SharedCard
            kind="gasto"
            expenseType={item.type}
            title={item.name}
            status={<StatusBadge status={item.status} />}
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
                isPending && (
                    <>
                        <SharedCardButton
                            tone="danger"
                            icon="close"
                            label={t('compartidos.reject')}
                            loading={loadingKind === 'rechazar'}
                            disabled={isLoading}
                            onClick={() => onRechazar(item.id)}
                        />
                        <SharedCardButton
                            tone="approve"
                            icon="check"
                            label={t('compartidos.approve')}
                            loading={loadingKind === 'aprobar'}
                            disabled={isLoading}
                            onClick={() => onAprobar(item)}
                        />
                    </>
                )
            }
        >
            {isPending && paidQuotas > 0 && (
                <p className="flex items-center gap-1.5 text-xs text-sky-700 dark:text-sky-300">
                    <Icon name="payments" className="text-sm" />
                    {t('compartidos.alreadyPaidQuotas', { count: paidQuotas })}
                </p>
            )}
            {item.status === ExpenseStatus.ACTIVE && item.assigned_entity_name && (
                <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                    <Icon name="account_balance" className="text-sm" />
                    {t('compartidos.assignedTo')} {item.assigned_entity_name}
                </p>
            )}
        </SharedCard>
    );
}
