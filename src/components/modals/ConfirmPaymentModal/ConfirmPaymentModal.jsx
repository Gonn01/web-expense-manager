import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import ModalOverlay from './components/ModalOverlay';
import ModalContainer from './components/ModalContainer';
import ModalHeader from './components/ModalHeader';
import SinglePaymentSection from './components/SinglePaymentSection';
import MultiPaymentSection from './components/MultiPaymentSection';
import ModalActions from './components/ModalActions';
import PaymentCommentField from './components/PaymentCommentField';
import PaymentQuotasField from './components/PaymentQuotasField';
import PaymentAmountField from './components/PaymentAmountField';
import VariableAmountsStepper from './components/VariableAmountsStepper';
import { isVariableAmount, parsePaidAmount } from '@/utils/paid-amount';
import { maxPayableQuotas } from '@/utils/payable-quotas';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';
import { isAwaitingApproval } from '@/utils/expense-approval';
import { normalizePaymentComment } from '@/utils/payment-comment';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { useSettlementStore } from '@/store/use-settlement-store';

export default function ConfirmInstallmentPaymentModal({
    open,
    onCancel,
    onConfirm,
    entityName,
    items = [],
    loading = false,
    settlementActive = true,
    allowComment = false,
    allowMultipleQuotas = false,
}) {
    const [removedIds, setRemovedIds] = useState(() => new Set());
    const [comment, setComment] = useState('');
    const [quotas, setQuotas] = useState(1);
    const [paidAmount, setPaidAmount] = useState('');
    const [variableAmounts, setVariableAmounts] = useState({});
    const typedAmounts = Object.values(variableAmounts).some((v) => String(v ?? '').trim());
    const requestClose = useDiscardGuard(
        Boolean(comment.trim() || paidAmount || typedAmounts),
        onCancel,
        {
            busy: loading,
        },
    );

    useEffect(() => {
        if (!open) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);

        return () => {
            document.body.style.overflow = prev;
            document.removeEventListener('keydown', onKey);
        };
    }, [open, requestClose]);

    const itemsKey = items.map((it) => it.id).join(',');
    useEffect(() => {
        setRemovedIds(new Set());
        setComment('');
        setQuotas(1);
        setPaidAmount('');
        setVariableAmounts({});
    }, [open, itemsKey]);

    const activeItems = useMemo(
        () => items.filter((it) => !removedIds.has(it.id)),
        [items, removedIds],
    );
    const removedItems = useMemo(
        () => items.filter((it) => removedIds.has(it.id)),
        [items, removedIds],
    );

    const isSingle = items.length === 1;
    const single = isSingle ? items[0] : null;
    const markedInSession = useSettlementStore(
        (s) => !settlementActive && isSingle && Boolean(s.checkedExpenses[String(single.id)]),
    );
    const skipsPostponed = !isSingle && settlementActive;
    const variableSingle = isSingle && isVariableAmount(single);

    const postponedItems = useMemo(
        () => (skipsPostponed ? items.filter((it) => it.is_postponed) : []),
        [items, skipsPostponed],
    );
    const payableItems = useMemo(
        () => activeItems.filter((it) => !(skipsPostponed && it.is_postponed)),
        [activeItems, skipsPostponed],
    );
    const removedPayableItems = useMemo(
        () => removedItems.filter((it) => !(skipsPostponed && it.is_postponed)),
        [removedItems, skipsPostponed],
    );
    const variableItems = useMemo(
        () => (isSingle ? [] : payableItems.filter(isVariableAmount)),
        [payableItems, isSingle],
    );
    const parsedVariableAmounts = useMemo(
        () =>
            Object.fromEntries(
                variableItems.map((it) => [it.id, parsePaidAmount(variableAmounts[it.id])]),
            ),
        [variableItems, variableAmounts],
    );

    if (!open) return null;

    const removeItem = (id) =>
        setRemovedIds((prev) => {
            const next = new Set(prev);
            next.add(id);
            return next;
        });

    const restoreItem = (id) =>
        setRemovedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });

    const showComment = allowComment && isSingle && !settlementActive;
    const maxQuotas =
        allowMultipleQuotas && isSingle && !settlementActive && !variableSingle
            ? maxPayableQuotas(single)
            : 1;
    const quotasToPay = Math.min(quotas, maxQuotas);
    const parsedPaidAmount = variableSingle ? parsePaidAmount(paidAmount) : null;
    const missingPaidAmount = variableSingle && parsedPaidAmount === null;
    const paidAmountError =
        variableSingle && paidAmount !== '' && missingPaidAmount
            ? t('payment.paidAmountRequired')
            : undefined;

    const missingVariableAmounts = Object.values(parsedVariableAmounts).some((v) => v === null);
    const cannotConfirm = !payableItems.length || missingPaidAmount || missingVariableAmounts;

    const setVariableAmount = (id, value) =>
        setVariableAmounts((prev) => ({ ...prev, [id]: value }));

    const handleConfirm = () => {
        if (cannotConfirm) return;
        onConfirm?.(payableItems, {
            comment: showComment ? normalizePaymentComment(comment) : null,
            quotas: quotasToPay,
            amount: parsedPaidAmount,
            amounts: parsedVariableAmounts,
        });
    };

    const verbo = settlementActive ? t('payment.verbMark') : t('payment.verbRecord');
    const registraMsg = settlementActive
        ? t('modals.itSRecordedWhenYouFinishThe')
        : t('modals.itSRecordedNowInThisExpense');

    return createPortal(
        <ModalOverlay onClose={loading ? undefined : requestClose}>
            <ModalContainer>
                <ModalHeader
                    icon="payments"
                    title={
                        settlementActive
                            ? isSingle
                                ? t('modals.markInstallmentPayment')
                                : t('modals.markInstallmentPayments')
                            : isSingle
                              ? t('modals.recordInstallmentPayment')
                              : t('modals.recordInstallmentPayments')
                    }
                    description={
                        isSingle
                            ? t('payment.singleDescription', {
                                  verb: verbo,
                                  name: single.name,
                                  entity: entityName,
                                  detail: registraMsg,
                              })
                            : t('payment.multiDescription', {
                                  count: payableItems.length,
                                  verb: verbo,
                                  entity: entityName,
                                  detail: registraMsg,
                              })
                    }
                />

                {markedInSession && (
                    <div className="mb-3 flex items-start gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-left text-xs text-sky-700 dark:text-sky-300">
                        <Icon name="playlist_add_check" className="text-base shrink-0 mt-px" />
                        <span>{t('payment.markedInSessionNotice')}</span>
                    </div>
                )}

                {payableItems.some(isAwaitingApproval) && (
                    <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left text-xs text-amber-700 dark:text-amber-300">
                        <Icon name="hourglass_top" className="text-base shrink-0 mt-px" />
                        <span>
                            <Trans
                                i18nKey="payment.awaitingApprovalWarning"
                                components={{ strong: <strong /> }}
                            />
                        </span>
                    </div>
                )}

                {isSingle ? (
                    <SinglePaymentSection
                        item={single}
                        quotas={quotasToPay}
                        paidAmount={variableSingle ? parsedPaidAmount : null}
                    />
                ) : (
                    <MultiPaymentSection
                        items={payableItems}
                        removedItems={removedPayableItems}
                        postponedItems={postponedItems}
                        paidAmounts={parsedVariableAmounts}
                        onRemove={removeItem}
                        onRestore={restoreItem}
                    />
                )}

                <VariableAmountsStepper
                    items={variableItems}
                    amounts={variableAmounts}
                    onChange={setVariableAmount}
                    disabled={loading}
                />

                {variableSingle && (
                    <PaymentAmountField
                        item={single}
                        value={paidAmount}
                        onChange={setPaidAmount}
                        disabled={loading}
                        error={paidAmountError}
                    />
                )}

                {maxQuotas > 1 && (
                    <PaymentQuotasField
                        value={quotasToPay}
                        max={maxQuotas}
                        onChange={setQuotas}
                        disabled={loading}
                        showAvailable={!single.fixed_expense}
                    />
                )}

                {showComment && (
                    <PaymentCommentField value={comment} onChange={setComment} disabled={loading} />
                )}

                <ModalActions
                    onCancel={requestClose}
                    onConfirm={handleConfirm}
                    loading={loading}
                    disabled={cannotConfirm}
                />
            </ModalContainer>
        </ModalOverlay>,
        document.body,
    );
}
