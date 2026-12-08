import Icon from '@/components/Icon';

const ICON_TONES = {
    income: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    expense: 'bg-red-500/10 text-red-500 dark:text-red-400',
    overall: 'bg-primary/15 text-primary',
};

export default function BalanceSection({ icon, tone, label, vertical, children }) {
    const spacing = vertical
        ? 'py-3 first:pt-0 last:pb-0'
        : 'py-3 first:pt-0 last:pb-0 sm:py-0 sm:px-4 sm:first:pl-0 sm:last:pr-0';

    return (
        <div className={`flex min-w-0 flex-col gap-2.5 ${spacing}`}>
            <div className="flex items-center gap-2">
                <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${ICON_TONES[tone]}`}
                >
                    <Icon name={icon} className="text-lg" />
                </span>
                <p className="whitespace-nowrap text-slate-700 dark:text-slate-200 text-sm font-semibold leading-normal">
                    {label}
                </p>
            </div>
            {children}
        </div>
    );
}
