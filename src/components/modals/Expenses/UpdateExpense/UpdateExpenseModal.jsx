import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import useAuth from '@/store/use-auth-store.js';
import { useEntitiesStore } from '@/store/use-entities-store.js';
import Icon from '@/components/Icon.jsx';
import TextInput from '@/components/TextInput.jsx';
import ExpenseTypeSelector from '@/components/modals/Expenses/components/ExpenseTypeSelector.jsx';
import EntitySelector from '@/components/modals/Expenses/components/EntitySelector.jsx';
import ExpenseAmountSection from '@/components/modals/Expenses/components/ExpenseAmountSection.jsx';
import ExpenseInstallmentsSection from '@/components/modals/Expenses/components/ExpenseInstallmentsSection.jsx';
import PendingInvitationExpenseNotice from '@/components/modals/Expenses/components/PendingInvitationExpenseNotice.jsx';
import CategorySelector from '@/components/modals/Expenses/components/CategorySelector.jsx';
import ExpenseModeSelector from '@/components/modals/Expenses/components/ExpenseModeSelector.jsx';
import VariableAmountToggle from '@/components/modals/Expenses/components/VariableAmountToggle.jsx';
import LockedField from '@/components/modals/Expenses/components/LockedField.jsx';
import LockReason from '@/components/modals/Expenses/components/LockReason.jsx';
import { useCategoriesStore } from '@/store/use-categories-store.js';
import { transferTargets } from '@/utils/expense-transfer';
import { useDiscardGuard } from '@/hooks/use-discard-guard.js';
import ExpenseFormErrors from '@/components/modals/Expenses/components/ExpenseFormErrors.jsx';
import {
    validateExpenseForm,
    focusFirstError,
    exceedsMaxInstallments,
} from '@/utils/validate-expense.js';
import { t } from '@/i18n';
import SessionNotice from '@/components/SessionNotice';
import {
    installmentAmountFromTotal,
    totalFromInstallmentAmount,
} from '@/utils/installment-amounts.js';
import { isUnacceptedSharedOriginal } from '@/utils/unaccepted-shared';
import BusyContent from '@/components/BusyContent';

export default function UpdateExpenseModal({ gasto, onClose, onSave }) {
    const { sessionId } = useAuth();
    const { entities, createEntity } = useEntitiesStore();

    const containerRef = useRef(null);

    const [type, setType] = useState(gasto.type);
    const [name, setName] = useState(gasto.name);
    const [entity, setEntity] = useState(gasto.financial_entity_id);

    const [amount, setAmount] = useState(String(gasto.amount));
    const [currency, setCurrency] = useState(gasto.currency_type);

    const entityOptions = useMemo(
        () => [
            ...entities.filter((e) => e.id == gasto.financial_entity_id),
            ...transferTargets(gasto, entities),
        ],
        [entities, gasto],
    );

    const locks = gasto.shared_edit_locks ?? gasto.edit_locks ?? {};
    const paidLock = locks.payed_quotas ?? t('modals.paymentsAreRecordedWithPayAndUndone');

    const [isFixed, setIsFixed] = useState(Boolean(gasto.fixed_expense));
    const [isVariableAmount, setIsVariableAmount] = useState(
        Boolean(gasto.fixed_expense && gasto.variable_amount),
    );
    const [isInstallment, setIsInstallment] = useState(
        !gasto.fixed_expense && gasto.number_of_quotas > 1,
    );

    const [installments, setInstallments] = useState(
        gasto.number_of_quotas > 1 ? String(gasto.number_of_quotas) : '',
    );
    const [installmentAmount, setInstallmentAmount] = useState(() =>
        installmentAmountFromTotal(String(gasto.amount), installments),
    );
    const [installmentAmountDrivesTotal, setInstallmentAmountDrivesTotal] = useState(false);

    const handleTotalAmountChange = (value) => {
        setAmount(value);
        setInstallmentAmountDrivesTotal(false);
        if (isInstallment) setInstallmentAmount(installmentAmountFromTotal(value, installments));
    };

    const handleInstallmentAmountChange = (value) => {
        setInstallmentAmount(value);
        setInstallmentAmountDrivesTotal(true);
        setAmount(totalFromInstallmentAmount(value, installments));
    };

    const handleInstallmentsChange = (value) => {
        setInstallments(value);
        if (installmentAmountDrivesTotal) {
            setAmount(totalFromInstallmentAmount(installmentAmount, value));
        } else {
            setInstallmentAmount(installmentAmountFromTotal(amount, value));
        }
    };

    const paidQuotas = Number(gasto.payed_quotas) || 0;
    const committedQuotas = paidQuotas + (Number(gasto.pending_quotas) || 0);
    const hasPayments = committedQuotas > 0;

    const [saving, setSaving] = useState(false);
    const [showNewEntity, setShowNewEntity] = useState(false);
    const [newEntityName, setNewEntityName] = useState('');

    const { categories, loading: loadingCategories, createCategory } = useCategoriesStore();
    const [selectedCategoryIds, setSelectedCategoryIds] = useState(
        (gasto.categories ?? []).map((c) => c.id),
    );

    const handleToggleCategory = (id) => {
        setSelectedCategoryIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const handleCreateCategory = async (name) => {
        const created = await createCategory(name, sessionId);
        setSelectedCategoryIds((prev) => [...prev, created.id]);
    };

    const totalInstallments = Number(installments) || 0;
    const paid = Math.min(paidQuotas, totalInstallments);
    const progressPct = totalInstallments > 0 ? Math.min(100, (paid / totalInstallments) * 100) : 0;

    const errors = useMemo(
        () => validateExpenseForm({ entity, name, amount, isInstallment, installments }),
        [entity, name, amount, isInstallment, installments],
    );
    const [submitted, setSubmitted] = useState(false);
    const visibleErrors = submitted ? errors : {};
    const installmentsFieldError =
        visibleErrors.installments ??
        (isInstallment && exceedsMaxInstallments(installments) ? errors.installments : undefined);
    const installmentsError =
        isInstallment && installments !== '' && totalInstallments < committedQuotas
            ? t('form.quotasBelowCommitted', { count: committedQuotas })
            : null;

    const canSave = useMemo(() => {
        const base = name?.trim() && entity && Number(amount) > 0 && currency;
        if (!base) return false;
        if (!isInstallment) return true;
        const total = Number(installments);
        return (
            Number.isInteger(total) &&
            total >= Math.max(1, committedQuotas) &&
            !exceedsMaxInstallments(total)
        );
    }, [name, entity, amount, currency, isInstallment, installments, committedQuotas]);

    const amountNote =
        hasPayments && Number(amount) !== Number(gasto.amount)
            ? t('modals.paymentsAlreadyRecordedKeepTheirAmountThe')
            : null;

    const handleCreateEntity = async () => {
        if (!newEntityName.trim()) return;

        try {
            const created = await createEntity(newEntityName.trim(), sessionId);
            setEntity(created.id);
            setShowNewEntity(false);
            setNewEntityName('');
        } catch (err) {
            console.error('Error creando entidad', err);
        }
    };

    const initialCategoryIds = (gasto.categories ?? []).map((c) => c.id);
    const dirty =
        type !== gasto.type ||
        name !== gasto.name ||
        String(entity) !== String(gasto.financial_entity_id) ||
        Number(amount) !== Number(gasto.amount) ||
        currency !== gasto.currency_type ||
        isFixed !== Boolean(gasto.fixed_expense) ||
        isVariableAmount !== Boolean(gasto.fixed_expense && gasto.variable_amount) ||
        isInstallment !== (!gasto.fixed_expense && gasto.number_of_quotas > 1) ||
        installments !== (gasto.number_of_quotas > 1 ? String(gasto.number_of_quotas) : '') ||
        newEntityName.trim() !== '' ||
        selectedCategoryIds.length !== initialCategoryIds.length ||
        selectedCategoryIds.some((id) => !initialCategoryIds.includes(id));

    const requestClose = useDiscardGuard(dirty, onClose, { busy: saving });

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [requestClose]);

    useEffect(() => {
        const prevScroll = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevScroll;
        };
    }, []);

    const doSave = async (payload) => {
        setSaving(true);
        try {
            await onSave?.(payload);
        } catch (err) {
            console.error('Error actualizando gasto', err);
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async () => {
        if (saving) return;
        if (Object.keys(errors).length > 0 || !canSave) {
            setSubmitted(true);
            focusFirstError(containerRef.current, errors);
            return;
        }

        const payload = {
            financial_entity_id: entity,
            name: name.trim(),
            amount: Number(amount),
            number_of_quotas: isFixed
                ? gasto.number_of_quotas
                : isInstallment
                  ? Number(installments)
                  : 1,
            currency_type: currency,
            fixed_expense: isFixed,
            variable_amount: isFixed && isVariableAmount,
            image_url: gasto.image_url ?? null,
            type,
            category_ids: selectedCategoryIds,
        };

        await doSave(payload);
    };

    const modal = (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onMouseDown={requestClose}
            />

            <div
                ref={containerRef}
                className="
                    relative z-10 w-[92vw] max-w-2xl max-h-[90dvh] overflow-y-auto
                    rounded-2xl shadow-xl bg-white dark:bg-[#111714] border border-slate-200 dark:border-[#29382f]
                "
            >
                <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-[#29382f] px-4 sm:px-6 py-4 bg-white dark:bg-[#111714]">
                    <div className="flex items-center gap-3 text-slate-900 dark:text-white">
                        <Icon name="edit" className="text-primary" />
                        <h2 className="text-slate-900 dark:text-white text-lg font-bold">
                            {t('modals.editExpenseDebt')}
                        </h2>
                    </div>

                    <button
                        onClick={requestClose}
                        disabled={saving}
                        className="disabled:opacity-50 disabled:cursor-not-allowed flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-[#3d5245] cursor-pointer"
                    >
                        <Icon name="close" className="text-xl" />
                    </button>
                </header>

                <div className="p-4 sm:p-6 space-y-6">
                    {gasto.shared_edit_locks && (
                        <p className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                            <Icon name="group" className="text-base shrink-0 mt-px" />
                            {t('form.sharedEditNotice', {
                                name: gasto.shared_counterparty?.name ?? t('people.otherPerson'),
                            })}
                        </p>
                    )}
                    {isUnacceptedSharedOriginal(gasto) && gasto.shared_partner_name && (
                        <p className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                            <Icon name="group" className="text-base shrink-0 mt-px" />
                            {t('form.unacceptedSharedEditNotice', {
                                name: gasto.shared_partner_name,
                            })}
                        </p>
                    )}
                    <SessionNotice gasto={gasto} action="edit" />
                    <LockedField reason={locks.type}>
                        <ExpenseTypeSelector type={type} setType={setType} />
                    </LockedField>

                    <LockedField reason={locks.name}>
                        <div data-field="name">
                            <TextInput
                                label={t('modals.expenseName')}
                                placeholder={t('modals.eGPersonalLoan')}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                error={visibleErrors.name}
                            />
                        </div>
                    </LockedField>

                    <LockedField reason={locks.mode}>
                        <ExpenseModeSelector
                            isInstallment={isInstallment}
                            isFixed={isFixed}
                            onChange={({ isInstallment: i, isFixed: f }) => {
                                setIsInstallment(i);
                                setIsFixed(f);
                                if (!f) setIsVariableAmount(false);
                                setInstallmentAmountDrivesTotal(false);
                                setInstallmentAmount(
                                    i ? installmentAmountFromTotal(amount, installments) : '',
                                );
                            }}
                        />
                    </LockedField>

                    {isFixed && (
                        <VariableAmountToggle
                            checked={isVariableAmount}
                            onChange={setIsVariableAmount}
                            lock={locks.variable_amount}
                        />
                    )}

                    <ExpenseAmountSection
                        amount={amount}
                        setAmount={handleTotalAmountChange}
                        currency={currency}
                        setCurrency={setCurrency}
                        amountLock={locks.amount}
                        currencyLock={locks.currency_type}
                        amountNote={amountNote}
                        error={visibleErrors.amount}
                        label={
                            isFixed && isVariableAmount
                                ? t('modals.estimatedAmount')
                                : t('modals.totalAmount')
                        }
                    />

                    {isInstallment && (
                        <div className="space-y-1.5">
                            <ExpenseInstallmentsSection
                                installments={installments}
                                setInstallments={handleInstallmentsChange}
                                installmentAmount={installmentAmount}
                                setInstallmentAmount={handleInstallmentAmountChange}
                                paidInstallments={String(paidQuotas)}
                                setPaidInstallments={() => {}}
                                paid={paid}
                                totalInstallments={totalInstallments}
                                progressPct={progressPct}
                                installmentsLock={locks.number_of_quotas}
                                installmentAmountLock={locks.amount}
                                error={installmentsFieldError}
                                paidLock={paidLock}
                            />
                            {installmentsError && (
                                <p className="text-red-600 dark:text-red-400 text-sm">
                                    {installmentsError}
                                </p>
                            )}
                        </div>
                    )}

                    <LockedField reason={locks.financial_entity_id}>
                        <EntitySelector
                            entity={entity}
                            setEntity={setEntity}
                            entities={entityOptions}
                            showNewEntity={showNewEntity}
                            setShowNewEntity={setShowNewEntity}
                            newEntityName={newEntityName}
                            setNewEntityName={setNewEntityName}
                            handleCreateEntity={handleCreateEntity}
                            error={visibleErrors.entity}
                        />
                    </LockedField>

                    <PendingInvitationExpenseNotice
                        entity={entityOptions.find((e) => String(e.id) === String(entity))}
                    />

                    <CategorySelector
                        categories={categories}
                        selectedIds={selectedCategoryIds}
                        onToggle={handleToggleCategory}
                        onCreate={handleCreateCategory}
                        loading={loadingCategories}
                    />

                    {!isInstallment && !isFixed && (
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-3 select-none opacity-60">
                                <div
                                    className={`w-5 h-5 rounded flex items-center justify-center border shrink-0
                                    ${paidQuotas > 0 ? 'bg-primary border-primary' : 'border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620]'}`}
                                >
                                    {paidQuotas > 0 && (
                                        <span className="text-black text-xs font-bold">✓</span>
                                    )}
                                </div>
                                <span className="text-slate-900 dark:text-white text-sm font-medium">
                                    {t('modals.paid')}
                                </span>
                            </div>
                            <LockReason reason={paidLock} />
                        </div>
                    )}
                </div>

                <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 dark:border-[#29382f] px-4 sm:px-6 py-4 bg-white dark:bg-[#111714]">
                    <ExpenseFormErrors errors={visibleErrors} />

                    <button
                        onClick={requestClose}
                        disabled={saving}
                        className="h-11 px-4 text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-slate-100 dark:hover:bg-[#29382f] rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {t('common.cancel')}
                    </button>

                    <button
                        disabled={saving}
                        onClick={handleSubmit}
                        className="btn-save relative h-11 px-4 text-sm font-bold flex items-center rounded-lg bg-primary text-black cursor-pointer"
                    >
                        <BusyContent busy={saving} className="flex items-center gap-2">
                            <Icon name="save" />
                            {t('common.saveChanges')}
                        </BusyContent>
                    </button>
                </footer>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
}
