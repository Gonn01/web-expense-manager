export default function EntityAvatar({ name, done }) {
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
                done ? 'bg-emerald-500/15 text-emerald-500' : 'bg-primary/15 text-primary'
            }`}
        >
            {initials}
        </div>
    );
}
