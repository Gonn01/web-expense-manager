export const receivedPaidQuotas = (item) =>
    (Number(item?.payed_quotas) || 0) + (Number(item?.pending_payments) || 0);
