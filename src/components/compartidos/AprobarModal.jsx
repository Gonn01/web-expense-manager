import { useState, useEffect } from 'react';
import Icon from '@/components/Icon';
import { useEntitiesStore } from '@/store/use-entities-store';
import useAuth from '@/store/use-auth-store';
import Select from '@/components/Select';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';
import BusyContent from '@/components/BusyContent';
import { receivedPaidQuotas } from '@/utils/received-paid-quotas';

export default function AprobarModal({ open, gasto, onClose, onConfirm, loading }) {
    const { sessionId } = useAuth();
    const { entities, loading: loadingEntities, loadEntities } = useEntitiesStore();

    const [selectedMode, setSelectedMode] = useState('existing');
    const [selectedEntityId, setSelectedEntityId] = useState('');
    const [typedEntityName, setTypedEntityName] = useState(null);

    useEffect(() => {
        if (!open) return;
        const suggestedId = gasto?.suggested_entity_id;
        const store = useEntitiesStore.getState();
        if (store.entities.length === 0 || (suggestedId && !store.getEntityById(suggestedId))) {
            loadEntities(sessionId);
        }
        setTypedEntityName(null);
        setSelectedEntityId(gasto?.suggested_entity_id?.toString() || '');
        setSelectedMode('existing');
    }, [open, gasto?.id, gasto?.suggested_entity_id, loadEntities, sessionId]);

    const linkedEntity = entities.find(
        (e) =>
            String(e.id) === String(gasto?.suggested_entity_id) ||
            (gasto?.sender_id != null && String(e.linked_user_id) === String(gasto.sender_id)),
    );
    const hasEntities = entities.length > 0;
    const checkingEntities = !hasEntities && loadingEntities;
    const mode = hasEntities ? selectedMode : 'new';
    const defaultEntityName = hasEntities
        ? ''
        : (gasto?.sender_name || gasto?.sender_email || '').trim();
    const newEntityName = typedEntityName ?? defaultEntityName;

    const initialEntityId = gasto?.suggested_entity_id?.toString() || '';
    const dirty =
        !linkedEntity &&
        (newEntityName.trim() !== defaultEntityName ||
            (hasEntities && selectedEntityId !== initialEntityId));
    const requestClose = useDiscardGuard(dirty, onClose, { busy: loading });

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, requestClose]);

    if (!open) return null;

    const paidQuotas = receivedPaidQuotas(gasto);

    const canConfirm =
        !loading &&
        !checkingEntities &&
        (Boolean(linkedEntity) ||
            (mode === 'existing' ? !!selectedEntityId : newEntityName.trim().length > 0));

    const handleConfirm = () => {
        if (linkedEntity) {
            onConfirm(Number(linkedEntity.id), null);
        } else if (mode === 'existing') {
            onConfirm(Number(selectedEntityId), null);
        } else {
            onConfirm(null, newEntityName.trim());
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
        >
            <div
                className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl w-full max-w-md max-h-full overflow-y-auto p-4 sm:p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold mb-1 dark:text-white flex items-center gap-2">
                    <Icon name="check_circle" className="text-green-500" />
                    {t('compartidos.approveSharedExpense')}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">
                    <span className="font-medium dark:text-white">{gasto?.name}</span>
                    {' · '}
                    {gasto?.currency_type} {Number(gasto?.amount).toLocaleString(getIntlLocale())}
                </p>
                {paidQuotas > 0 && (
                    <p className="-mt-3 mb-5 flex items-start gap-1.5 text-sm text-sky-700 dark:text-sky-300">
                        <Icon name="payments" className="text-base" />
                        {t('compartidos.approveRecordsPaidQuotas', { count: paidQuotas })}
                    </p>
                )}

                {linkedEntity && (
                    <p className="flex items-start gap-1.5 text-sm break-words text-zinc-700 dark:text-zinc-200">
                        <Icon name="link" className="text-base shrink-0 mt-0.5" />
                        <span className="min-w-0">
                            {t('compartidos.approveInLinkedEntity', {
                                name:
                                    gasto?.sender_name ||
                                    gasto?.sender_email ||
                                    t('common.theOtherPerson'),
                                entity: linkedEntity.name,
                            })}
                        </span>
                    </p>
                )}

                {!linkedEntity && hasEntities && (
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setSelectedMode('existing')}
                            className={`flex-1 py-2 text-sm rounded-lg font-medium border transition-colors ${
                                mode === 'existing'
                                    ? 'bg-primary text-background-dark border-primary'
                                    : 'border-zinc-300 dark:border-zinc-700 dark:text-white'
                            }`}
                        >
                            {t('compartidos.existingEntity')}
                        </button>
                        <button
                            onClick={() => setSelectedMode('new')}
                            className={`flex-1 py-2 text-sm rounded-lg font-medium border transition-colors ${
                                mode === 'new'
                                    ? 'bg-primary text-background-dark border-primary'
                                    : 'border-zinc-300 dark:border-zinc-700 dark:text-white'
                            }`}
                        >
                            {t('compartidos.createNew')}
                        </button>
                    </div>
                )}

                {!linkedEntity && mode === 'existing' && (
                    <Select
                        value={selectedEntityId}
                        onChange={setSelectedEntityId}
                        placeholder={t('compartidos.selectAnEntity')}
                        aria-label={t('common.entity')}
                        className="w-full px-3 py-2 rounded-lg border dark:border-zinc-700 bg-white dark:bg-zinc-800 dark:text-white text-sm cursor-pointer"
                        options={entities.map((e) => ({ value: e.id, label: e.name }))}
                    />
                )}

                {!linkedEntity && mode === 'new' && (
                    <label className="block">
                        {!hasEntities && (
                            <span className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-200">
                                {t('compartidos.entityName')}
                            </span>
                        )}
                        <input
                            type="text"
                            aria-label={t('compartidos.entityName')}
                            placeholder={`Ej: ${gasto?.sender_name || t('compartidos.entityName')}`}
                            value={newEntityName}
                            disabled={checkingEntities}
                            onChange={(e) => setTypedEntityName(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border dark:border-zinc-700 bg-transparent dark:text-white text-sm disabled:opacity-50"
                        />
                    </label>
                )}

                <div className="flex justify-between mt-6">
                    <button
                        disabled={loading}
                        onClick={requestClose}
                        className="px-4 py-2 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 dark:text-white text-sm"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        disabled={!canConfirm}
                        onClick={handleConfirm}
                        className="btn-save relative px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium flex items-center"
                    >
                        <BusyContent busy={loading} className="flex items-center gap-2">
                            <Icon name="check" className="text-sm" />
                            {t('compartidos.approve')}
                        </BusyContent>
                    </button>
                </div>
            </div>
        </div>
    );
}
