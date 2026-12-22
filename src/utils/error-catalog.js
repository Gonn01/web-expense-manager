import { ErrorCode } from './error-codes';

export const ERROR_PRESENTATION = Object.freeze({
    [ErrorCode.VALIDATION_ERROR]: { variant: 'snackbar', icon: 'error' },

    [ErrorCode.EXPENSE_NOT_FOUND]: {
        messageKey: 'errors.codes.EXPENSE_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_POSTPONED]: {
        messageKey: 'errors.codes.EXPENSE_POSTPONED.message',
        variant: 'snackbar',
        icon: 'schedule',
    },
    [ErrorCode.PAID_EXPENSE_NOT_POSTPONABLE]: {
        messageKey: 'errors.codes.PAID_EXPENSE_NOT_POSTPONABLE.message',
        variant: 'snackbar',
        icon: 'schedule',
    },
    [ErrorCode.EXPENSE_NOT_PENDING_APPROVAL]: {
        messageKey: 'errors.codes.EXPENSE_NOT_PENDING_APPROVAL.message',
        variant: 'snackbar',
    },
    [ErrorCode.NO_LINKED_SHARED_EXPENSE]: {
        messageKey: 'errors.codes.NO_LINKED_SHARED_EXPENSE.message',
        variant: 'snackbar',
    },
    [ErrorCode.SHARED_EXPENSE_NOT_REJECTED]: {
        messageKey: 'errors.codes.SHARED_EXPENSE_NOT_REJECTED.message',
        variant: 'snackbar',
    },
    [ErrorCode.SHARED_EXPENSE_UNLINKED]: {
        messageKey: 'errors.codes.SHARED_EXPENSE_UNLINKED.message',
        variant: 'snackbar',
    },
    [ErrorCode.SHARED_EXPENSE_NOT_RESTORABLE]: {
        messageKey: 'errors.codes.SHARED_EXPENSE_NOT_RESTORABLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.SHARED_EXPENSE_NOT_PAUSABLE]: {
        messageKey: 'errors.codes.SHARED_EXPENSE_NOT_PAUSABLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.PAID_EXPENSE_NOT_PAUSABLE]: {
        messageKey: 'errors.codes.PAID_EXPENSE_NOT_PAUSABLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_PAUSED]: {
        messageKey: 'errors.codes.EXPENSE_PAUSED.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_PAYMENTS_IN_PROGRESS]: {
        messageKey: 'errors.codes.EXPENSE_PAYMENTS_IN_PROGRESS.message',
        variant: 'snackbar',
    },
    [ErrorCode.PAUSED_EXPENSE_NOT_RESTORABLE]: {
        messageKey: 'errors.codes.PAUSED_EXPENSE_NOT_RESTORABLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_NOT_PAUSED]: {
        messageKey: 'errors.codes.EXPENSE_NOT_PAUSED.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_NOT_SHAREABLE]: {
        messageKey: 'errors.codes.EXPENSE_NOT_SHAREABLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_NOT_ACTIVE]: {
        messageKey: 'errors.codes.EXPENSE_NOT_ACTIVE.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_ALREADY_PAID]: {
        messageKey: 'errors.codes.EXPENSE_ALREADY_PAID.message',
        variant: 'snackbar',
    },
    [ErrorCode.NO_QUOTAS_TO_REVERT]: {
        messageKey: 'errors.codes.NO_QUOTAS_TO_REVERT.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVALID_ID_LIST]: {
        messageKey: 'errors.codes.INVALID_ID_LIST.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_ENTITY_NOT_EDITABLE]: {
        variant: 'dialog',
        titleKey: 'errors.codes.EXPENSE_ENTITY_NOT_EDITABLE.title',
        tone: 'warning',
    },
    [ErrorCode.EXPENSE_FIELD_NOT_EDITABLE]: {
        variant: 'dialog',
        titleKey: 'errors.codes.EXPENSE_FIELD_NOT_EDITABLE.title',
        tone: 'warning',
    },
    [ErrorCode.VARIABLE_AMOUNT_REQUIRED]: {
        messageKey: 'errors.codes.VARIABLE_AMOUNT_REQUIRED.message',
        variant: 'snackbar',
    },

    [ErrorCode.ENTITY_NOT_FOUND]: {
        messageKey: 'errors.codes.ENTITY_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.FINANCIAL_ENTITY_NOT_FOUND]: {
        messageKey: 'errors.codes.FINANCIAL_ENTITY_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.PAYMENT_ENTITY_NOT_FOUND]: {
        messageKey: 'errors.codes.PAYMENT_ENTITY_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.ENTITY_NOT_FOUND_OR_NOT_OWNED]: {
        messageKey: 'errors.codes.ENTITY_NOT_FOUND_OR_NOT_OWNED.message',
        variant: 'snackbar',
    },
    [ErrorCode.ENTITY_ALREADY_EXISTS]: {
        messageKey: 'errors.codes.ENTITY_ALREADY_EXISTS.message',
        variant: 'snackbar',
    },
    [ErrorCode.ENTITY_OR_NAME_REQUIRED]: {
        messageKey: 'errors.codes.ENTITY_OR_NAME_REQUIRED.message',
        variant: 'snackbar',
    },
    [ErrorCode.CANNOT_LINK_OWN_ACCOUNT]: {
        messageKey: 'errors.codes.CANNOT_LINK_OWN_ACCOUNT.message',
        variant: 'snackbar',
    },
    [ErrorCode.ENTITY_ALREADY_LINKED]: {
        messageKey: 'errors.codes.ENTITY_ALREADY_LINKED.message',
        messageParams: (details) => (details?.entity_name ? { name: details.entity_name } : null),
        variant: 'snackbar',
    },
    [ErrorCode.ENTITY_ALREADY_HAS_LINK]: {
        messageKey: 'errors.codes.ENTITY_ALREADY_HAS_LINK.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVITATION_NOT_FOUND]: {
        messageKey: 'errors.codes.INVITATION_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVITATION_EXPIRED]: {
        messageKey: 'errors.codes.INVITATION_EXPIRED.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVITATION_ALREADY_PENDING]: {
        messageKey: 'errors.codes.INVITATION_ALREADY_PENDING.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVITED_EMAIL_REGISTERED]: {
        messageKey: 'errors.codes.INVITED_EMAIL_REGISTERED.message',
        variant: 'snackbar',
    },

    [ErrorCode.USER_NOT_FOUND]: {
        messageKey: 'errors.codes.USER_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.USER_EMAIL_NOT_FOUND]: {
        messageKey: 'errors.codes.USER_EMAIL_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVALID_CREDENTIALS]: {
        messageKey: 'errors.codes.INVALID_CREDENTIALS.message',
        variant: 'snackbar',
    },
    [ErrorCode.EMAIL_ALREADY_REGISTERED]: {
        messageKey: 'errors.codes.EMAIL_ALREADY_REGISTERED.message',
        variant: 'snackbar',
    },
    [ErrorCode.EMAIL_REGISTERED_WITH_GOOGLE]: {
        messageKey: 'errors.codes.EMAIL_REGISTERED_WITH_GOOGLE.message',
        variant: 'snackbar',
    },
    [ErrorCode.INVALID_GOOGLE_TOKEN]: {
        messageKey: 'errors.codes.INVALID_GOOGLE_TOKEN.message',
        variant: 'snackbar',
    },
    [ErrorCode.GOOGLE_EMAIL_NOT_VERIFIED]: {
        messageKey: 'errors.codes.GOOGLE_EMAIL_NOT_VERIFIED.message',
        variant: 'snackbar',
    },
    [ErrorCode.GOOGLE_NOT_CONFIGURED]: {
        messageKey: 'errors.codes.GOOGLE_NOT_CONFIGURED.message',
        variant: 'snackbar',
    },
    [ErrorCode.LINK_REQUIRES_PASSWORD]: {
        messageKey: 'errors.codes.LINK_REQUIRES_PASSWORD.message',
        variant: 'snackbar',
    },
    [ErrorCode.INCORRECT_PASSWORD]: {
        messageKey: 'errors.codes.INCORRECT_PASSWORD.message',
        variant: 'snackbar',
    },
    [ErrorCode.REAUTHENTICATION_REQUIRED]: {
        messageKey: 'errors.codes.REAUTHENTICATION_REQUIRED.message',
        variant: 'snackbar',
    },
    [ErrorCode.EMAIL_NOT_VERIFIED]: {
        messageKey: 'errors.codes.EMAIL_NOT_VERIFIED.message',
        variant: 'snackbar',
    },
    [ErrorCode.AUTH_EMAIL_NOT_CONFIGURED]: {
        messageKey: 'errors.codes.AUTH_EMAIL_NOT_CONFIGURED.message',
        variant: 'snackbar',
    },

    [ErrorCode.TOO_MANY_ATTEMPTS]: {
        messageKey: 'errors.codes.TOO_MANY_ATTEMPTS.message',
        variant: 'snackbar',
    },

    [ErrorCode.NOT_AUTHORIZED]: {
        messageKey: 'errors.codes.NOT_AUTHORIZED.message',
        variant: 'dialog',
        titleKey: 'errors.codes.NOT_AUTHORIZED.title',
        tone: 'warning',
    },
    [ErrorCode.PENDING_PAYMENT_NOT_FOUND]: {
        messageKey: 'errors.codes.PENDING_PAYMENT_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.PAYMENT_NOT_FOUND]: {
        messageKey: 'errors.codes.PAYMENT_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.PAYMENT_REGISTERED_BY_OTHER]: {
        messageKey: 'errors.codes.PAYMENT_REGISTERED_BY_OTHER.message',
        variant: 'snackbar',
    },
    [ErrorCode.EXPENSE_QUOTAS_COVERED]: {
        messageKey: 'errors.codes.EXPENSE_QUOTAS_COVERED.message',
        variant: 'snackbar',
    },
    [ErrorCode.REVERSAL_ALREADY_REQUESTED]: {
        messageKey: 'errors.codes.REVERSAL_ALREADY_REQUESTED.message',
        variant: 'snackbar',
    },
    [ErrorCode.REVERSAL_NOT_FOUND]: {
        messageKey: 'errors.codes.REVERSAL_NOT_FOUND.message',
        variant: 'snackbar',
    },

    [ErrorCode.EDIT_REQUEST_NOT_FOUND]: {
        messageKey: 'errors.codes.EDIT_REQUEST_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.EDIT_ALREADY_REQUESTED]: {
        messageKey: 'errors.codes.EDIT_ALREADY_REQUESTED.message',
        variant: 'snackbar',
    },
    [ErrorCode.EDIT_WITHOUT_CHANGES]: {
        messageKey: 'errors.codes.EDIT_WITHOUT_CHANGES.message',
        variant: 'snackbar',
    },

    [ErrorCode.SETTLEMENT_REQUIRED]: {
        messageKey: 'errors.codes.SETTLEMENT_REQUIRED.message',
        variant: 'snackbar',
        icon: 'playlist_add_check',
    },
    [ErrorCode.NO_OPEN_SESSION]: {
        messageKey: 'errors.codes.NO_OPEN_SESSION.message',
        variant: 'snackbar',
    },
    [ErrorCode.SETTLEMENT_EMPTY]: {
        messageKey: 'errors.codes.SETTLEMENT_EMPTY.message',
        variant: 'snackbar',
        icon: 'playlist_add_check',
    },
    [ErrorCode.PLAN_ENTITY_LIMIT]: {
        messageKey: 'errors.codes.PLAN_ENTITY_LIMIT.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_ENTITY_LIMIT.title',
        tone: 'warning',
    },
    [ErrorCode.PLAN_EXPENSE_LIMIT]: {
        messageKey: 'errors.codes.PLAN_EXPENSE_LIMIT.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_EXPENSE_LIMIT.title',
        tone: 'warning',
    },
    [ErrorCode.PLAN_CATEGORY_LIMIT]: {
        messageKey: 'errors.codes.PLAN_CATEGORY_LIMIT.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_CATEGORY_LIMIT.title',
        tone: 'warning',
    },
    [ErrorCode.PLAN_LINK_LIMIT]: {
        messageKey: 'errors.codes.PLAN_LINK_LIMIT.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_LINK_LIMIT.title',
        tone: 'warning',
    },
    [ErrorCode.PLAN_NOTIFICATIONS_NOT_INCLUDED]: {
        messageKey: 'errors.codes.PLAN_NOTIFICATIONS_NOT_INCLUDED.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_NOTIFICATIONS_NOT_INCLUDED.title',
        tone: 'warning',
    },
    [ErrorCode.PLAN_HISTORY_LIMIT]: {
        messageKey: 'errors.codes.PLAN_HISTORY_LIMIT.message',
        variant: 'dialog',
        titleKey: 'errors.codes.PLAN_HISTORY_LIMIT.title',
        tone: 'warning',
    },
    [ErrorCode.SNAPSHOT_NOT_FOUND]: {
        messageKey: 'errors.codes.SNAPSHOT_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.PARTIAL_PAYMENT_NOTHING_TO_PAY]: {
        messageKey: 'errors.codes.PARTIAL_PAYMENT_NOTHING_TO_PAY.message',
        variant: 'snackbar',
    },
    [ErrorCode.PARTIAL_PAYMENT_NOT_LESS]: {
        messageKey: 'errors.codes.PARTIAL_PAYMENT_NOT_LESS.message',
        variant: 'snackbar',
    },
    [ErrorCode.PARTIAL_PAYMENT_SHARED]: {
        messageKey: 'errors.codes.PARTIAL_PAYMENT_SHARED.message',
        variant: 'snackbar',
    },
    [ErrorCode.NOTIFICATION_NOT_FOUND]: {
        messageKey: 'errors.codes.NOTIFICATION_NOT_FOUND.message',
        variant: 'snackbar',
    },
    [ErrorCode.NOTIFICATION_WITHOUT_ACTION]: {
        messageKey: 'errors.codes.NOTIFICATION_WITHOUT_ACTION.message',
        variant: 'snackbar',
    },
    [ErrorCode.PUSH_NOT_CONFIGURED]: {
        messageKey: 'errors.codes.PUSH_NOT_CONFIGURED.message',
        variant: 'snackbar',
    },
});

export const STATUS_PRESENTATION = Object.freeze({
    0: {
        messageKey: 'errors.status.0.message',
        variant: 'dialog',
        titleKey: 'errors.status.0.title',
        tone: 'error',
    },
    400: { messageKey: 'errors.status.400.message', variant: 'snackbar' },
    401: {
        messageKey: 'errors.status.401.message',
        variant: 'dialog',
        titleKey: 'errors.status.401.title',
        tone: 'warning',
    },
    403: {
        messageKey: 'errors.status.403.message',
        variant: 'dialog',
        titleKey: 'errors.status.403.title',
        tone: 'warning',
    },
    404: { messageKey: 'errors.status.404.message', variant: 'snackbar' },
    409: { messageKey: 'errors.status.409.message', variant: 'snackbar' },
    422: { messageKey: 'errors.status.422.message', variant: 'snackbar' },
    429: {
        messageKey: 'errors.status.429.message',
        variant: 'snackbar',
    },
    500: {
        messageKey: 'errors.status.500.message',
        variant: 'dialog',
        titleKey: 'errors.status.500.title',
        tone: 'error',
    },
    503: {
        messageKey: 'errors.status.503.message',
        variant: 'dialog',
        titleKey: 'errors.status.503.title',
        tone: 'error',
    },
});

export const GENERIC_ERROR = Object.freeze({
    messageKey: 'errors.generic.message',
    variant: 'snackbar',
    icon: 'error',
    titleKey: 'errors.generic.title',
    tone: 'error',
});
