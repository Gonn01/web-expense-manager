import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import useAuth from '@/store/use-auth-store';

import Icon from '@/components/Icon';
import TextInput from '@/components/TextInput';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { entityLinkFailedMessage, isEntityLinkError } from '@/utils/entity-link';
import { invalidEmailMessage, isInvalidEmailError } from '@/utils/email';
import { createEntityOrInvite } from '@/store/use-invitation-store';
import { Currency, ExpenseType } from '@/utils/enums';
import { useCategoriesStore } from '@/store/use-categories-store';
import ExpenseTypeSelector from '../components/ExpenseTypeSelector';
import EntitySelector from '../components/EntitySelector';
import PendingInvitationExpenseNotice from '../components/PendingInvitationExpenseNotice';
import SharedExpenseNotice from '../components/SharedExpenseNotice';
import ExpenseAmountSection from '../components/ExpenseAmountSection';
import ExpenseInstallmentsSection from '../components/ExpenseInstallmentsSection';
import CategorySelector from '../components/CategorySelector';
import ExpenseModeSelector from '../components/ExpenseModeSelector';
import VariableAmountToggle from '../components/VariableAmountToggle';
import PaymentEntitySection from '../components/PaymentEntitySection';
import ExpenseFormErrors from '../components/ExpenseFormErrors';
import {
    validateExpenseForm,
    focusFirstError,
    exceedsMaxInstallments,
} from '@/utils/validate-expense';
import { t } from '@/i18n';
import { paidQuotasStayPending } from '@/utils/expense-approval';
import {
    installmentAmountFromTotal,
    totalFromInstallmentAmount,
} from '@/utils/installment-amounts';
import BusyContent from '@/components/BusyContent';

export default function NewExpenseModal({
    onClose,
    onSave,
    saving = false,
    defaultEntityId = null,
}) {
    const { sessionId } = useAuth();

    const [type, setType] = useState(null);
    const [name, setName] = useState('');
    const [entity, setEntity] = useState(defaultEntityId || '');

    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState(Currency.ARS);

    const [installments, setInstallments] = useState('');
    const [installmentAmount, setInstallmentAmount] = useState('');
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

    const [newEntityFor, setNewEntityFor] = useState(null);
    const [newEntityName, setNewEntityName] = useState('');
    const [newEntityEmail, setNewEntityEmail] = useState('');
    const [newEntityLinkError, setNewEntityLinkError] = useState(null);
    const [newEntityEmailError, setNewEntityEmailError] = useState(null);
    const [isFixed, setIsFixed] = useState(false);
    const [isVariableAmount, setIsVariableAmount] = useState(false);
    const [isInstallment, setIsInstallment] = useState(false);
    const [isPaid, setIsPaid] = useState(false);
    const [isPostponed, setIsPostponed] = useState(false);
    const [paidInstallments, setPaidInstallments] = useState('');
    const [payWithEntity, setPayWithEntity] = useState(false);
    const [paymentEntity, setPaymentEntity] = useState('');
    const { entities, loading, createEntity } = useEntitiesStore();
    const [loadingNewEntity, setLoadingNewEntity] = useState(false);

    const { categories, loading: loadingCategories, createCategory } = useCategoriesStore();
    const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);

    const handleToggleCategory = (id) => {
        setSelectedCategoryIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const handleCreateCategory = async (name) => {
        const created = await createCategory(name, sessionId);
        setSelectedCategoryIds((prev) => [...prev, created.id]);
    };

    useEffect(() => {
        if (!loading && entities.length === 0) {
            setNewEntityFor('main');
        }
    }, [loading, entities.length]);
    const totalInstallments = Number(installments) || 0;
    const paid = Math.min(Number(paidInstallments) || 0, totalInstallments);
    const progressPct = totalInstallments > 0 ? Math.min(100, (paid / totalInstallments) * 100) : 0;
    const fullyPaid = isInstallment
        ? totalInstallments > 0 && paid >= totalInstallments
        : !isFixed && isPaid;
    const postponed = isPostponed && !fullyPaid;
    const registeredPaidQuotas = isInstallment ? paid : !isFixed && isPaid ? 1 : 0;
    const selectedEntity = entities.find((e) => String(e.id) === String(entity));
    const showSharedPaidNote = paidQuotasStayPending(selectedEntity, registeredPaidQuotas);

    const containerRef = useRef(null);

    const errors = useMemo(
        () =>
            validateExpenseForm({
                type,
                requireType: true,
                entity,
                name,
                amount,
                isInstallment,
                installments,
                payWithEntity,
                paymentEntity,
            }),
        [type, entity, name, amount, isInstallment, installments, payWithEntity, paymentEntity],
    );
    const [submitted, setSubmitted] = useState(false);
    const visibleErrors = submitted ? errors : {};
    const installmentsFieldError =
        visibleErrors.installments ??
        (isInstallment && exceedsMaxInstallments(installments) ? errors.installments : undefined);

    const handleCreateEntity = async ({ withoutLinking = false } = {}) => {
        if (!newEntityName.trim()) return;
        setLoadingNewEntity(true);
        setNewEntityLinkError(null);
        setNewEntityEmailError(null);
        try {
            const created = await createEntityOrInvite({
                name: newEntityName.trim(),
                email: withoutLinking ? undefined : newEntityEmail.trim() || undefined,
                create: ({ name, email, invitar }) =>
                    createEntity(name, sessionId, email, { invitar }),
            });
            if (!created) return;
            if (newEntityFor === 'payment') setPaymentEntity(created.id);
            else setEntity(created.id);
            setNewEntityFor(null);
            setNewEntityName('');
            setNewEntityEmail('');
        } catch (err) {
            if (isInvalidEmailError(err)) setNewEntityEmailError(invalidEmailMessage());
            else if (isEntityLinkError(err)) setNewEntityLinkError(entityLinkFailedMessage(err));
            else console.error('Error creando entidad', err);
        } finally {
            setLoadingNewEntity(false);
        }
    };

    const changeNewEntityEmail = (value) => {
        setNewEntityEmail(value);
        setNewEntityLinkError(null);
        setNewEntityEmailError(null);
    };

    const changeNewEntityFor = (target) => {
        setNewEntityFor(target);
        setNewEntityLinkError(null);
        setNewEntityEmailError(null);
    };

    const newEntityLinkProps = {
        linkError: newEntityLinkError,
        emailError: newEntityEmailError,
        onUseAnotherEmail: () => setNewEntityLinkError(null),
        onCreateWithoutLinking: () => handleCreateEntity({ withoutLinking: true }),
    };

    const dirty =
        type !== null ||
        name.trim() !== '' ||
        String(entity) !== String(defaultEntityId || '') ||
        amount !== '' ||
        currency !== Currency.ARS ||
        installments !== '' ||
        paidInstallments !== '' ||
        isFixed ||
        isVariableAmount ||
        isInstallment ||
        isPaid ||
        isPostponed ||
        payWithEntity ||
        paymentEntity !== '' ||
        newEntityName.trim() !== '' ||
        newEntityEmail.trim() !== '' ||
        selectedCategoryIds.length > 0;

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

    function handleSubmit() {
        if (saving) return;
        if (Object.keys(errors).length > 0) {
            setSubmitted(true);
            focusFirstError(containerRef.current, errors);
            return;
        }

        const payload = {
            financial_entity_id: entity,
            name: name.trim(),
            amount: Number(amount),
            number_of_quotas: isInstallment ? Number(installments) : 1,
            currency_type: currency,
            first_quota_date: null,
            fixed_expense: isFixed,
            variable_amount: isFixed && isVariableAmount,
            image: null,
            type,
            payed_quotas: isInstallment ? Number(paidInstallments) || 0 : isPaid ? 1 : 0,
            category_ids: selectedCategoryIds,
            payment_entity_id: payWithEntity ? paymentEntity : null,
            postponed,
        };

        onSave?.(payload);
    }

    const modalContent = (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="fixed inset-0 bg-black/60" onMouseDown={requestClose} />

            <div
                ref={containerRef}
                className="relative z-10 w-[92vw] max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl shadow-xl bg-white dark:bg-[#111714] border border-slate-200 dark:border-[#29382f]"
            >
                <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-[#29382f] px-4 sm:px-6 py-4 bg-white dark:bg-[#111714]">
                    <div className="flex items-center gap-3 text-slate-900 dark:text-white">
                        <Icon name="add_circle" className="text-primary" />
                        <h2 className="text-slate-900 dark:text-white text-lg font-bold">
                            {t('modals.newExpenseDebt')}
                        </h2>
                    </div>

                    <button
                        onClick={requestClose}
                        aria-label={t('common.close')}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-[#3d5245] cursor-pointer"
                    >
                        <Icon name="close" className="text-xl" />
                    </button>
                </header>

                <div className="p-4 sm:p-6 space-y-6">
                    <ExpenseTypeSelector type={type} setType={setType} error={visibleErrors.type} />

                    <div data-field="name">
                        <TextInput
                            label={t('modals.expenseName')}
                            placeholder={t('modals.eGPersonalLoan')}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            error={visibleErrors.name}
                        />
                    </div>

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
                            if (!i) {
                                setInstallments('');
                                setPaidInstallments('');
                            }
                            setIsPaid(false);
                        }}
                    />

                    {isFixed && (
                        <VariableAmountToggle
                            checked={isVariableAmount}
                            onChange={setIsVariableAmount}
                        />
                    )}

                    <ExpenseAmountSection
                        amount={amount}
                        setAmount={handleTotalAmountChange}
                        currency={currency}
                        setCurrency={setCurrency}
                        error={visibleErrors.amount}
                        label={
                            isFixed && isVariableAmount
                                ? t('modals.estimatedAmount')
                                : t('modals.totalAmount')
                        }
                    />

                    {isInstallment && (
                        <ExpenseInstallmentsSection
                            error={installmentsFieldError}
                            installments={installments}
                            setInstallments={handleInstallmentsChange}
                            installmentAmount={installmentAmount}
                            setInstallmentAmount={handleInstallmentAmountChange}
                            paidInstallments={paidInstallments}
                            setPaidInstallments={setPaidInstallments}
                            paid={paid}
                            totalInstallments={totalInstallments}
                            progressPct={progressPct}
                        />
                    )}

                    <EntitySelector
                        entity={entity}
                        setEntity={setEntity}
                        loading={loading}
                        loadingNewEntity={loadingNewEntity}
                        entities={entities}
                        showNewEntity={newEntityFor === 'main'}
                        setShowNewEntity={(show) => changeNewEntityFor(show ? 'main' : null)}
                        newEntityName={newEntityName}
                        setNewEntityName={setNewEntityName}
                        newEntityEmail={newEntityEmail}
                        setNewEntityEmail={changeNewEntityEmail}
                        handleCreateEntity={() => handleCreateEntity()}
                        newEntityLink={newEntityLinkProps}
                        error={visibleErrors.entity}
                    />

                    {selectedEntity?.linked_user_id != null && (
                        <SharedExpenseNotice
                            icon="group"
                            text={t('payment.newExpenseSharedNotice', {
                                name:
                                    selectedEntity.linked_user_name ||
                                    selectedEntity.linked_user_email ||
                                    t('common.theOtherPerson'),
                            })}
                        />
                    )}

                    <PendingInvitationExpenseNotice entity={selectedEntity} />

                    <CategorySelector
                        categories={categories}
                        selectedIds={selectedCategoryIds}
                        onToggle={handleToggleCategory}
                        onCreate={handleCreateCategory}
                        loading={loadingCategories}
                    />

                    {!isInstallment && !isFixed && (
                        <label
                            onClick={() => setIsPaid((v) => !v)}
                            className="flex items-center gap-3 cursor-pointer select-none"
                        >
                            <div
                                className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 cursor-pointer
                                    ${isPaid ? 'bg-primary border-primary' : 'border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620]'}`}
                            >
                                {isPaid && <span className="text-black text-xs font-bold">✓</span>}
                            </div>
                            <span className="text-slate-900 dark:text-white text-sm font-medium">
                                {t('modals.paid')}
                            </span>
                        </label>
                    )}

                    {showSharedPaidNote && (
                        <SharedExpenseNotice
                            icon="hourglass_top"
                            text={t('payment.sharedPaidQuotasStayPending')}
                        />
                    )}

                    <PaymentEntitySection
                        error={visibleErrors.paymentEntity}
                        enabled={payWithEntity}
                        setEnabled={setPayWithEntity}
                        entities={entities}
                        paymentEntity={paymentEntity}
                        setPaymentEntity={setPaymentEntity}
                        excludeId={entity}
                        showNewEntity={newEntityFor === 'payment'}
                        setShowNewEntity={(show) => changeNewEntityFor(show ? 'payment' : null)}
                        newEntityName={newEntityName}
                        setNewEntityName={setNewEntityName}
                        newEntityEmail={newEntityEmail}
                        setNewEntityEmail={changeNewEntityEmail}
                        handleCreateEntity={() => handleCreateEntity()}
                        newEntityLink={newEntityLinkProps}
                        loadingNewEntity={loadingNewEntity}
                        oppositeTypeLabel={
                            type === ExpenseType.EGRESO
                                ? t('form.paymentEntityIncome')
                                : type === ExpenseType.INGRESO
                                  ? t('form.paymentEntityExpense')
                                  : null
                        }
                    />

                    <label
                        onClick={() => !fullyPaid && setIsPostponed((v) => !v)}
                        className={`flex items-start gap-3 select-none ${
                            fullyPaid ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                    >
                        <div
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0
                                ${fullyPaid ? 'cursor-not-allowed' : 'cursor-pointer'}
                                ${postponed ? 'bg-primary border-primary' : 'border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620]'}`}
                        >
                            {postponed && <span className="text-black text-xs font-bold">✓</span>}
                        </div>
                        <span className="text-slate-900 dark:text-white text-sm font-medium">
                            {t('common.postponeToTheNextSettlementSession')}
                            <span className="block text-xs font-normal text-slate-500 dark:text-[#9eb7a8]">
                                {fullyPaid
                                    ? t('modals.notAvailableAPaidExpenseHasNothing')
                                    : t('modals.itStaysOutOfTheCurrentSettlement')}
                            </span>
                        </span>
                    </label>
                </div>
                <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 dark:border-[#29382f] px-4 sm:px-6 py-4 bg-white dark:bg-[#111714]">
                    <ExpenseFormErrors errors={visibleErrors} />

                    <button
                        onClick={requestClose}
                        className="h-11 px-4 text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-slate-100 dark:hover:bg-[#29382f] rounded-lg cursor-pointer"
                    >
                        {t('common.cancel')}
                    </button>

                    <button
                        disabled={saving}
                        onClick={handleSubmit}
                        className="btn-save relative h-11 px-4 text-sm font-bold flex items-center rounded-lg bg-primary text-black cursor-pointer hover:bg-primary/80"
                    >
                        <BusyContent busy={saving}>{t('modals.saveExpense')}</BusyContent>
                    </button>
                </footer>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
