import { t } from '@/i18n';
import SharedCard from './SharedCard';
import SharedCardButton from './SharedCardButton';

export default function BajaCard({ baja, onResponder, loading }) {
    const isLoading = Boolean(loading);
    const who = baja.actor_name ?? t('common.theOtherPerson');
    const esEntidad = baja.event === 'entidad.eliminada';

    return (
        <SharedCard
            kind="baja"
            expenseType={esEntidad ? null : baja.type}
            title={esEntidad ? baja.entity_name : baja.gasto_name}
            date={baja.created_at}
            actions={
                <>
                    <SharedCardButton
                        label={t('notifications.deleteTooNo')}
                        icon="inventory_2"
                        loading={loading?.kind === 'conservar'}
                        disabled={isLoading}
                        onClick={() => onResponder(baja, false)}
                    />
                    <SharedCardButton
                        tone="danger"
                        icon="delete"
                        label={t('notifications.deleteTooYes')}
                        loading={loading?.kind === 'eliminar'}
                        disabled={isLoading}
                        onClick={() => onResponder(baja, true)}
                    />
                </>
            }
        >
            <p className="text-sm break-words text-zinc-700 dark:text-zinc-200">
                {esEntidad
                    ? t('realtime.entityDeletedOffer', { who, entity: baja.entity_name })
                    : t('realtime.expenseDeletedOffer', { who, expense: `"${baja.gasto_name}"` })}
                {baja.confirmed_payments > 0 && t('realtime.expenseUnsharedConfirmed')}
            </p>
        </SharedCard>
    );
}
