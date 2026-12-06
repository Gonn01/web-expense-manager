export default function StatCard({ label, vertical = false, children }) {
    return (
        <div
            className={`flex ${vertical ? 'w-full' : 'min-w-0'} flex-col gap-2 rounded-xl p-3 border border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-white/3`}
        >
            <p className="whitespace-nowrap text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
                {label}
            </p>
            {children}
        </div>
    );
}
