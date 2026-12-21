const TONES = {
    marked: 'bg-emerald-500/15 text-emerald-500',
    mixed: 'bg-emerald-500/15 text-emerald-500',
    postponed: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
};

export default function EntityAvatar({ name, decision }) {
    const initials =
        (name ?? '?')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase() ?? '')
            .join('') || '?';

    return (
        <div
            className={`flex items-center justify-center rounded-lg shrink-0 size-9 text-sm font-bold ${
                TONES[decision] ?? 'bg-primary/15 text-primary'
            }`}
        >
            {initials}
        </div>
    );
}
