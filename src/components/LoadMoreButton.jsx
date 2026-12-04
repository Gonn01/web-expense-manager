import { t } from '@/i18n';

export default function LoadMoreButton({ hasMore, loading, onClick, className = '' }) {
    if (!hasMore) return null;

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={loading}
            aria-busy={loading}
            aria-label={loading ? t('common.loadingMore') : undefined}
            className={`relative cursor-pointer self-center h-10 px-4 my-3 rounded-lg border border-zinc-300 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 disabled:cursor-wait dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-white/5 ${className}`}
        >
            <span className={loading ? 'invisible' : ''}>{t('common.loadMore')}</span>
            {loading && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin" />
                </span>
            )}
        </button>
    );
}
