import LoadMoreButton from '@/components/LoadMoreButton';
import { t } from '@/i18n';

export function ListContainer({ empty, emptyLabel, loading = false, list = null, children }) {
    if (loading) {
        return (
            <div
                role="status"
                className="flex items-center justify-center gap-2 py-6 text-sm text-zinc-500 dark:text-zinc-400"
            >
                <span className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin" />
                {t('common.loadingMore')}
            </div>
        );
    }

    return (
        <div className="flex flex-col">
            <div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
                {empty ? (
                    <div className="text-sm text-zinc-500 dark:text-zinc-400 py-6">
                        {emptyLabel}
                    </div>
                ) : (
                    children
                )}
            </div>
            {list && (
                <LoadMoreButton
                    hasMore={list.hasMore}
                    loading={list.loadingMore}
                    onClick={list.loadMore}
                />
            )}
        </div>
    );
}
