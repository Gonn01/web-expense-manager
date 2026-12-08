import { useEffect, useState } from 'react';
import AmountInput from '@/components/AmountInput';
import Select from '@/components/Select';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { formatMoney } from '@/utils/format-money';
import { roundMoney } from '@/utils/round-money';
import { validatePartialAmount } from '../utils/partial-payment';
import { t } from '@/i18n';

const INPUT_CLASS =
    'mt-2 w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-slate-900 dark:text-white disabled:cursor-not-allowed disabled:opacity-60';

function initialForm(partial, defaultName) {
    return {
        amount: partial ? String(partial.paid_amount) : '',
        name: partial?.remainder_name ?? defaultName,
    };
}

export default function PartialPaymentModal({
    entityName,
    totals,
    partialOf,
    defaultName,
    onSave,
    onRemove,
    onClose,
}) {
    const [currency, setCurrency] = useState(totals[0]?.currency);
    const current = totals.find((it) => it.currency === currency) ?? totals[0];
    const existing = partialOf(current.currency);
    const [form, setForm] = useState(() => initialForm(existing, defaultName));
    const [error, setError] = useState('');
    const [busyAction, setBusyAction] = useState(null);
    const saving = busyAction != null;

    const dirty =
        form.amount !== initialForm(existing, defaultName).amount ||
        form.name.trim() !== initialForm(existing, defaultName).name;
    const requestClose = useDiscardGuard(dirty, onClose, { busy: saving });

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [requestClose]);

    const changeCurrency = (next) => {
        setCurrency(next);
        setForm(initialForm(partialOf(next), defaultName));
        setError('');
    };

    const amountError = validatePartialAmount(form.amount, current.total);
    const remainder = amountError ? null : roundMoney(current.total - Number(form.amount));

    const run = async (kind, action) => {
        setBusyAction(kind);
        const ok = await action();
        setBusyAction(null);
        if (ok) onClose();
    };

    const submit = () => {
        if (amountError) {
            setError(
                amountError === 'notLess'
                    ? t('partialPayment.amountNotLess')
                    : t('partialPayment.amountInvalid'),
            );
            return;
        }
        if (!form.name.trim()) {
            setError(t('partialPayment.nameRequired'));
            return;
        }
        run(() =>
            onSave({
                currency: current.currency,
                amount: roundMoney(form.amount),
                name: form.name.trim(),
            }),
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="partial-payment-title"
                className="w-full max-w-md max-h-full overflow-y-auto rounded-xl bg-white dark:bg-zinc-900 p-4 sm:p-6 shadow-xl"
            >
                <h2
                    id="partial-payment-title"
                    className="text-xl font-bold text-slate-900 dark:text-white"
                >
                    {t('partialPayment.title')}
                </h2>
                <p className="mt-1 mb-4 text-sm text-slate-500 dark:text-slate-400">
                    {t('partialPayment.description', { entity: entityName })}
                </p>

                {totals.length > 1 && (
                    <Select
                        className="mb-4 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-background-dark px-3 py-2 text-sm text-slate-900 dark:text-white cursor-pointer"
                        value={current.currency}
                        onChange={changeCurrency}
                        disabled={saving}
                        aria-label={t('partialPayment.currency')}
                        options={totals.map((it) => ({ value: it.currency, label: it.currency }))}
                    />
                )}

                <div className="mb-4 flex items-center justify-between rounded-lg bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm">
                    <span className="text-slate-600 dark:text-slate-300">
                        {t('partialPayment.markedTotal', { count: current.count })}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                        {formatMoney(current.total, current.currency)}
                    </span>
                </div>

                <label className="block text-sm text-zinc-600 dark:text-zinc-300">
                    {t('partialPayment.paidLabel', { currency: current.currency })}
                    <AmountInput
                        value={form.amount}
                        disabled={saving}
                        autoFocus
                        onChange={(amount) => {
                            setForm((prev) => ({ ...prev, amount }));
                            setError('');
                        }}
                        className={INPUT_CLASS}
                    />
                </label>

                <label className="mt-3 block text-sm text-zinc-600 dark:text-zinc-300">
                    {t('partialPayment.nameLabel')}
                    <input
                        type="text"
                        value={form.name}
                        disabled={saving}
                        onChange={(e) => {
                            setForm((prev) => ({ ...prev, name: e.target.value }));
                            setError('');
                        }}
                        className={INPUT_CLASS}
                    />
                </label>

                {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

                {remainder != null && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                        {t('partialPayment.remainderPreview', {
                            amount: formatMoney(remainder, current.currency),
                        })}
                    </p>
                )}

                <div className="mt-6 flex flex-wrap justify-end gap-3">
                    {existing && (
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => run('remove', () => onRemove(current.currency))}
                            className={`relative rounded-lg px-4 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed dark:text-red-400 dark:hover:bg-red-500/10 ${
                                busyAction === 'remove' ? '' : 'disabled:opacity-50'
                            }`}
                        >
                            <span className={busyAction === 'remove' ? 'invisible' : ''}>
                                {t('partialPayment.remove')}
                            </span>
                            {busyAction === 'remove' && (
                                <span className="absolute inset-0 m-auto h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                            )}
                        </button>
                    )}
                    <button
                        type="button"
                        disabled={saving}
                        onClick={requestClose}
                        className="rounded-lg bg-zinc-300 px-4 py-2 text-black hover:bg-zinc-400 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700 dark:text-white dark:hover:bg-zinc-600"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="button"
                        disabled={saving}
                        onClick={submit}
                        className="btn-save relative rounded-lg bg-primary px-4 py-2 font-bold text-background-dark"
                    >
                        <span className={busyAction === 'save' ? 'invisible' : ''}>
                            {t('partialPayment.save')}
                        </span>
                        {busyAction === 'save' && (
                            <span className="absolute inset-0 m-auto h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
