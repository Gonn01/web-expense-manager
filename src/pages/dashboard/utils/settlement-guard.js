import { useSettlementStore } from '@/store/use-settlement-store.js';
import { useSnackbarStore } from '@/store/use-snackbar-store.js';
import { t } from '@/i18n';

const SETTLEMENT_MSG = t('common.turnOnSettleModeToMarkPayments');

export function isSettlementActive() {
    return useSettlementStore.getState().active;
}

export function ensureSettlementActive() {
    if (isSettlementActive()) return true;
    useSnackbarStore.getState().show(SETTLEMENT_MSG, 'error', 'playlist_add_check');
    return false;
}
