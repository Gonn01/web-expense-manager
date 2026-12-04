import Icon from '@/components/Icon';
import { clampToToday, isInvertedRange, todayIsoDate } from '@/utils/date-range';
import { t } from '@/i18n';

export default function DateRangeFilter({ from, to, onChange, className = '' }) {
    const hasRange = from || to;
    const inverted = isInvertedRange(from, to);

    const today = todayIsoDate();

    const set = (patch) => onChange({ from, to, ...patch });

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {t('common.from')}
                    <input
                        type="date"
                        value={from}
                        max={to || today}
                        onChange={(e) => set({ from: clampToToday(e.target.value) })}
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5 text-sm text-zinc-900 dark:text-white dark:[color-scheme:dark]"
                    />
                </label>

                <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {t('common.to')}
                    <input
                        type="date"
                        value={to}
                        min={from || undefined}
                        max={today}
                        onChange={(e) => set({ to: clampToToday(e.target.value) })}
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5 text-sm text-zinc-900 dark:text-white dark:[color-scheme:dark]"
                    />
                </label>

                {hasRange && (
                    <button
                        type="button"
                        onClick={() => onChange({ from: '', to: '' })}
                        className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
                    >
                        <Icon name="close" className="text-sm" />
                        {t('common.clear')}
                    </button>
                )}
            </div>

            {inverted && (
                <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                    <Icon name="swap_vert" className="text-sm" />
                    {t('common.fromIsAfterToShowingTheRange')}
                </p>
            )}
        </div>
    );
}
