import { useState } from 'react';
import { useSettlementHistoryList } from './use-settlement-history-data';

const EMPTY_RANGE = { from: '', to: '' };

export function useSettlementHistoryUI() {
    const [range, setRange] = useState(EMPTY_RANGE);
    const history = useSettlementHistoryList(range);
    return { ...history, range, setRange };
}
