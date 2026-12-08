import Icon from '@/components/Icon';

const TONES = {
    approve: 'bg-green-500 text-white hover:bg-green-600',
    primary: 'bg-primary/20 text-primary hover:bg-primary/30',
    danger: 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50',
    neutral:
        'border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-white/5',
};

const BASE =
    'inline-flex h-8 flex-1 sm:flex-none items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold transition-colors disabled:opacity-50';

export default function SharedCardButton({
    tone = 'neutral',
    icon,
    label,
    loading = false,
    disabled = false,
    onClick,
}) {
    const className = `${BASE} ${TONES[tone] ?? TONES.neutral}`;
    const content = (
        <>
            <Icon
                name={loading ? 'progress_activity' : icon}
                className={`text-base ${loading ? 'animate-spin' : ''}`}
            />
            {label}
        </>
    );

    return (
        <button
            type="button"
            disabled={disabled || loading}
            onClick={onClick}
            className={className}
        >
            {content}
        </button>
    );
}
