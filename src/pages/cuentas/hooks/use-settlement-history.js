import { useCallback, useEffect, useMemo, useState } from 'react';
import useAuth from '@/store/use-auth-store';
import { fetchSettlementSnapshots, fetchSettlementSnapshotById } from '@/services/api';
import { usePagedList } from '@/hooks/use-paged-list';
import { rangeToInstants } from '@/utils/date-range';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { getIntlLocale } from '@/i18n';

const HISTORY_CACHE_KEY = 'settlementHistory';

const PAYMENT_STATUS_EVENTS = [
    'pago.confirmado',
    'pago.rechazado',
    'pago.retirado',
    'pago.reversion_solicitada',
    'pago.reversion_cancelada',
    'pago.reversion_aceptada',
    'pago.reversion_rechazada',
];

function usePaymentStatusEvents(userId, onEvent) {
    const events = useMemo(
        () => Object.fromEntries(PAYMENT_STATUS_EVENTS.map((name) => [name, onEvent])),
        [onEvent],
    );
    usePusherChannel(userRealtimeChannel(userId), events);
}

export function useSettlementHistoryList(range) {
    const { token, user } = useAuth();
    const rangeActive = Boolean(range.from || range.to);
    const params = useMemo(() => rangeToInstants(range.from, range.to), [range.from, range.to]);

    const fetchPage = useCallback(
        async (before) => {
            const page = await fetchSettlementSnapshots({ before, ...params }, token);
            return { items: page.items, next: page.next_before };
        },
        [token, params],
    );

    const list = usePagedList(fetchPage, {
        enabled: Boolean(token),
        cacheKey: rangeActive ? null : HISTORY_CACHE_KEY,
    });

    const reload = list.reload;
    const reloadSilently = useCallback(() => reload({ silent: true }), [reload]);
    usePaymentStatusEvents(user?.id, reloadSilently);

    return { ...list, snapshots: list.items, rangeActive };
}

export function useSettlementDetail(id) {
    const { token, user } = useAuth();
    const [snapshot, setSnapshot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!token || !id) return;
        let alive = true;
        setLoading(true);
        setError(false);
        fetchSettlementSnapshotById(id, token)
            .then((data) => alive && setSnapshot(data))
            .catch((err) => {
                console.error('Error cargando snapshot:', err);
                if (alive) setError(true);
            })
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [id, token]);

    const reloadSilently = useCallback(() => {
        if (!token || !id) return;
        fetchSettlementSnapshotById(id, token)
            .then(setSnapshot)
            .catch((err) => console.error('Error recargando snapshot:', err));
    }, [id, token]);
    usePaymentStatusEvents(user?.id, reloadSilently);

    return { snapshot, loading, error };
}

export function monthLabel(month) {
    if (!month) return '';
    const [y, m] = month.split('-').map(Number);
    if (!y || !m) return month;
    return new Intl.DateTimeFormat(getIntlLocale(), { month: 'long', year: 'numeric' }).format(
        new Date(y, m - 1, 1),
    );
}
