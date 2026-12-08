import LockReason from './LockReason';
import { t } from '@/i18n';

export default function VariableAmountToggle({ checked, onChange, lock }) {
    const disabled = Boolean(lock);

    return (
        <div className="space-y-1.5">
            <label
                className={`flex items-start gap-3 select-none ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
                <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={checked}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.checked)}
                />
                <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-primary
                        ${checked ? 'bg-primary border-primary' : 'border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620]'}`}
                >
                    {checked && <span className="text-black text-xs font-bold">✓</span>}
                </span>
                <span className="flex flex-col">
                    <span className="text-slate-900 dark:text-white text-sm font-medium">
                        {t('modals.variableAmount')}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t('modals.variableAmountHint')}
                    </span>
                </span>
            </label>
            <LockReason reason={lock} />
        </div>
    );
}
