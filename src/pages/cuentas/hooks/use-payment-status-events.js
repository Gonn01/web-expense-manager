import { useMemo } from 'react';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { userRealtimeChannel } from '@/utils/realtime-channel';

const PAYMENT_STATUS_EVENTS = [
    'pago.confirmado',
    'pago.rechazado',
    'pago.retirado',
    'pago.reversion_solicitada',
    'pago.reversion_cancelada',
    'pago.reversion_aceptada',
    'pago.reversion_rechazada',
];

export function usePaymentStatusEvents(userId, onEvent) {
    const events = useMemo(
        () => Object.fromEntries(PAYMENT_STATUS_EVENTS.map((name) => [name, onEvent])),
        [onEvent],
    );
    usePusherChannel(userRealtimeChannel(userId), events);
}
