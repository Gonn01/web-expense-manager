import { useCallback, useMemo } from 'react';
import useAuth from '@/store/use-auth-store';
import { fetchSettlementSnapshots } from '@/services/api';
import { usePagedList } from '@/hooks/use-paged-list';
import { rangeToInstants } from '@/utils/date-range';
import { usePaymentStatusEvents } from './use-payment-status-events';
import { usePlan } from '@/hooks/use-plan';
import { LIMITES_GRATIS_HISTORY_MONTHS } from '@/utils/plan';

const HISTORY_CACHE_KEY = 'settlementHistory';

export function useSettlementHistoryList(range) {
    const { sessionId, user } = useAuth();
    const rangeActive = Boolean(range.from || range.to);
    const params = useMemo(() => rangeToInstants(range.from, range.to), [range.from, range.to]);

    const fetchPage = useCallback(
        async (before) => {
            const page = await fetchSettlementSnapshots({ before, ...params }, sessionId);
            return { items: page.items, next: page.next_before };
        },
        [sessionId, params],
    );

    const list = usePagedList(fetchPage, {
        enabled: Boolean(sessionId),
        cacheKey: rangeActive ? null : HISTORY_CACHE_KEY,
    });

    const reload = list.reload;
    const reloadSilently = useCallback(() => reload({ silent: true }), [reload]);
    usePaymentStatusEvents(user?.id, reloadSilently);

    const { isPaid, limits } = usePlan();
    const historyMonths = isPaid ? null : (limits?.history_months ?? LIMITES_GRATIS_HISTORY_MONTHS);

    return { ...list, snapshots: list.items, rangeActive, historyMonths };
}
