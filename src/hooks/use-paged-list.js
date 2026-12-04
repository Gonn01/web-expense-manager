import { useCallback, useEffect, useRef, useState } from 'react';
import { useCachedState } from '@/store/use-screen-cache-store';
import { EMPTY_PAGED_LIST, appendPage } from '@/utils/paged-list';

function useListState(cacheKey) {
    const local = useState(EMPTY_PAGED_LIST);
    const cached = useCachedState(cacheKey ?? '__uncached__', EMPTY_PAGED_LIST);
    return cacheKey ? cached : [local[0], local[1], false];
}

export function usePagedList(fetchPage, { enabled = true, cacheKey = null } = {}) {
    const [list, setList, cached] = useListState(cacheKey);
    const [loading, setLoading] = useState(enabled && !cached);
    const [loadingMore, setLoadingMore] = useState(false);
    const generation = useRef(0);
    const listRef = useRef(list);
    const startedFromCache = useRef(cached);

    useEffect(() => {
        listRef.current = list;
    }, [list]);

    const load = useCallback(
        async ({ silent = false } = {}) => {
            const request = ++generation.current;
            if (!silent) setLoading(true);
            setLoadingMore(false);
            try {
                const page = await fetchPage(null);
                if (request !== generation.current) return;
                setList({
                    items: page.items ?? [],
                    next: page.next ?? null,
                    meta: page.meta ?? null,
                });
            } catch (err) {
                console.error('Error cargando la lista', err);
            } finally {
                if (request === generation.current) setLoading(false);
            }
        },
        [fetchPage, setList],
    );

    const loadMore = useCallback(async () => {
        const cursor = listRef.current.next;
        if (cursor == null) return;
        const request = generation.current;
        setLoadingMore(true);
        try {
            const page = await fetchPage(cursor);
            if (request !== generation.current) return;
            setList((prev) => ({
                ...prev,
                items: appendPage(prev.items, page.items ?? []),
                next: page.next ?? null,
            }));
        } catch (err) {
            console.error('Error cargando más elementos', err);
        } finally {
            if (request === generation.current) setLoadingMore(false);
        }
    }, [fetchPage, setList]);

    useEffect(() => {
        if (!enabled) return;
        load({ silent: startedFromCache.current });
        startedFromCache.current = false;
    }, [enabled, load]);

    const update = useCallback((change) => setList((prev) => change(prev)), [setList]);

    const replace = useCallback(
        (page) => {
            generation.current += 1;
            setLoading(false);
            setLoadingMore(false);
            setList({
                items: page.items ?? [],
                next: page.next ?? null,
                meta: page.meta ?? null,
            });
        },
        [setList],
    );

    return {
        items: list.items,
        meta: list.meta,
        hasMore: list.next != null,
        loading: enabled && loading,
        loadingMore,
        reload: load,
        loadMore,
        update,
        replace,
    };
}
