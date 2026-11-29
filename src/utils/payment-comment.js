export const PAYMENT_COMMENT_MAX_LENGTH = 200;

export function normalizePaymentComment(value) {
    if (typeof value !== 'string') return null;
    const comment = value.trim();
    return comment ? comment.slice(0, PAYMENT_COMMENT_MAX_LENGTH) : null;
}
