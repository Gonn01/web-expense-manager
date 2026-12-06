import { t } from '@/i18n';

export default function LinesWithTotal({ lines, total, totalClass }) {
    return (
        <div className="flex flex-col gap-0.5">
            {lines.map((line) => (
                <div
                    key={line.label}
                    className={`flex items-center justify-between gap-2 text-xs ${line.tone ?? 'text-slate-500 dark:text-slate-400'}`}
                >
                    <span>{line.label}</span>
                    <span className="whitespace-nowrap font-semibold">{line.value}</span>
                </div>
            ))}
            <div className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-black/10 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t('dashboard.incomeTotalLine')}
                </span>
                <span
                    className={`${totalClass} whitespace-nowrap font-bold leading-tight tracking-tight`}
                >
                    {total}
                </span>
            </div>
        </div>
    );
}
