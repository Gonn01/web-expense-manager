export default function FilterSection({ label, options, selected, onSelect }) {
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-sm font-medium text-slate-900 dark:text-white">
                {label}
            </legend>
            <div className="flex flex-wrap gap-2">
                {options.map(({ value, label: optionLabel }) => (
                    <button
                        key={String(value)}
                        type="button"
                        aria-pressed={selected === value}
                        onClick={() => onSelect(value)}
                        className={`px-3 py-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                            selected === value
                                ? 'border-primary bg-primary/15 text-slate-900 dark:text-white'
                                : 'border-slate-300 dark:border-[#3d5245] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                    >
                        {optionLabel}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}
