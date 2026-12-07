import { useState } from 'react';
import Icon from '@/components/Icon';
import PaymentAmountField from './PaymentAmountField';
import { parsePaidAmount } from '@/utils/paid-amount';
import { t } from '@/i18n';

const NAV_BUTTON =
    'flex items-center gap-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-zinc-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';

export default function VariableAmountsStepper({ items, amounts, onChange, disabled = false }) {
    const [index, setIndex] = useState(0);
    if (!items.length) return null;

    const current = Math.min(index, items.length - 1);
    const item = items[current];
    const value = amounts[item.id] ?? '';
    const invalid = value !== '' && parsePaidAmount(value) === null;
    const missing = items.filter((it) => parsePaidAmount(amounts[it.id]) === null).length;
    const isLast = current === items.length - 1;

    return (
        <section
            aria-label={t('payment.variableStepsTitle')}
            className="mt-3 flex flex-col gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 text-left"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <Icon name="edit_note" className="text-base" />
                    {t('payment.variableStepsTitle')}
                </p>
                <span className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
                    {t('payment.variableStepsProgress', {
                        current: current + 1,
                        total: items.length,
                    })}
                </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('payment.variableStepsHint')}
            </p>

            <div className="flex flex-wrap gap-1.5">
                {items.map((it, i) => {
                    const filled = parsePaidAmount(amounts[it.id]) !== null;
                    return (
                        <button
                            key={it.id}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={t('payment.variableStepsGoTo', { name: it.name })}
                            aria-current={i === current ? 'step' : undefined}
                            className={`flex size-7 items-center justify-center rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                                filled
                                    ? 'border-primary bg-primary text-black'
                                    : 'border-slate-300 dark:border-zinc-600 text-slate-600 dark:text-slate-300'
                            } ${i === current ? 'ring-2 ring-primary ring-offset-1 ring-offset-white dark:ring-offset-[#1c2620]' : ''}`}
                        >
                            {filled ? <Icon name="check" className="text-sm" /> : i + 1}
                        </button>
                    );
                })}
            </div>

            <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                    {item.name}
                </p>
                <PaymentAmountField
                    key={item.id}
                    item={item}
                    value={value}
                    onChange={(next) => onChange(item.id, next)}
                    disabled={disabled}
                    error={invalid ? t('payment.paidAmountRequired') : undefined}
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                    type="button"
                    className={NAV_BUTTON}
                    onClick={() => setIndex(current - 1)}
                    disabled={current === 0}
                    aria-label={t('payment.variableStepsPrevious')}
                >
                    <Icon name="chevron_left" className="text-lg" />
                    {t('payment.variableStepsPrevious')}
                </button>
                <button
                    type="button"
                    className={NAV_BUTTON}
                    onClick={() => setIndex(current + 1)}
                    disabled={isLast}
                    aria-label={t('payment.variableStepsNext')}
                >
                    {t('payment.variableStepsNext')}
                    <Icon name="chevron_right" className="text-lg" />
                </button>
            </div>

            <p
                className={`text-xs ${missing ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}`}
            >
                {missing
                    ? t('payment.variableStepsMissing', { count: missing })
                    : t('payment.variableStepsDone')}
            </p>
        </section>
    );
}
