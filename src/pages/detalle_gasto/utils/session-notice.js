import { t } from '@/i18n';
import { ExpenseType } from '@/utils/enums.js';

const MARKED_CONSEQUENCE = {
    edit: 'sessionNotice.markedEdit',
    delete: 'sessionNotice.markedDelete',
    pause: 'sessionNotice.markedPause',
    revert: 'sessionNotice.markedRevert',
    share: 'sessionNotice.markedShare',
    transfer: 'sessionNotice.markedTransfer',
};

const POSTPONED_CONSEQUENCE = {
    delete: 'sessionNotice.postponedDelete',
    pause: 'sessionNotice.postponedPause',
};

export function sessionNoticeLines(gasto, action, { marked, active, name } = {}) {
    if (!gasto) return [];
    if (marked) {
        const state =
            gasto.type === ExpenseType.INGRESO
                ? 'sessionNotice.markedCollected'
                : 'sessionNotice.markedPaid';
        return [t(state), t(MARKED_CONSEQUENCE[action], { name: name ?? t('people.otherPerson') })];
    }
    if (gasto.is_postponed) {
        const state = active ? 'sessionNotice.postponedCurrent' : 'sessionNotice.postponedNext';
        return [t(state), t(POSTPONED_CONSEQUENCE[action] ?? 'sessionNotice.postponedKept')];
    }
    return [];
}

export function sessionMarkState(state, gastoId) {
    return {
        marked: Boolean(state.checkedExpenses[String(gastoId)]),
        active: state.active,
    };
}
