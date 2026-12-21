import { useCallback, useEffect, useState } from 'react';
import useAuth from '@/store/use-auth-store';
import { fetchSettlementSnapshotById } from '@/services/api';
import { usePaymentStatusEvents } from './use-payment-status-events';

export function useSettlementDetail(id) {
    const { sessionId, user } = useAuth();
    const [snapshot, setSnapshot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!sessionId || !id) return;
        let alive = true;
        setLoading(true);
        setError(false);
        fetchSettlementSnapshotById(id, sessionId)
            .then((data) => alive && setSnapshot(data))
            .catch((err) => {
                console.error('Error cargando snapshot:', err);
                if (alive) setError(true);
            })
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [id, sessionId]);

    const reloadSilently = useCallback(() => {
        if (!sessionId || !id) return;
        fetchSettlementSnapshotById(id, sessionId)
            .then(setSnapshot)
            .catch((err) => console.error('Error recargando snapshot:', err));
    }, [id, sessionId]);
    usePaymentStatusEvents(user?.id, reloadSilently);

    return { snapshot, loading, error };
}
