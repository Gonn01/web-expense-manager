import AmountInput from './AmountInput';
import FieldError from './FieldError';

const INPUT_CLASS =
    'form-input block h-12 w-full rounded-lg border bg-white dark:bg-background-dark px-3 text-slate-900 dark:text-white disabled:opacity-60 disabled:cursor-not-allowed';

export default function TextInput({
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    disabled,
    error,
}) {
    const className = `${INPUT_CLASS} ${error ? 'border-red-500' : 'border-slate-300 dark:border-gray-700'}`;

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-gray-300">{label}</label>
            {type === 'amount' ? (
                <AmountInput
                    required
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    className={className}
                />
            ) : (
                <input
                    type={type}
                    required
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    className={className}
                />
            )}
            {error && <FieldError message={error} />}
        </div>
    );
}
