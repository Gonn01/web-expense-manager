import { useMemo } from 'react';
import { useSettlementStore } from '@/store/use-settlement-store.js';
import { relativeSince } from '../utils/relative-since';

export function useSettlement() {
    const active = useSettlementStore((s) => s.active);
    const session = useSettlementStore((s) => s.session);
    const checkedExpenses = useSettlementStore((s) => s.checkedExpenses);
    const loading = useSettlementStore((s) => s.loading);

    const checkedCount = useMemo(() => Object.keys(checkedExpenses).length, [checkedExpenses]);

    return {
        active,
        session,
        startedAt: session?.started_at ?? null,
        startedLabel: session?.started_at ? relativeSince(session.started_at) : null,
        checkedExpenses,
        checkedCount,
        loading,
    };
}
