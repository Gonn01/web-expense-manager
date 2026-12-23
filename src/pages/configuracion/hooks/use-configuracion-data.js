import { useEffect, useState, useCallback } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import useAuth from '@/store/use-auth-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import {
    clearSueldo,
    deleteAccount,
    fetchPasswordStatus,
    revokeAllSessions,
    updatePassword,
    updatePreferredCurrency,
    updateSueldo,
} from '@/services/api';
import { Currency } from '@/utils/enums';
import { t } from '@/i18n';
import { auth, googleProvider } from '@/lib/firebase';
import { usePlanStore } from '@/store/use-plan-store';
import { usePlan } from '@/hooks/use-plan';

const CURRENCY_VALUES = Object.values(Currency);

const reauthenticateWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user.getIdToken();
};

export function useConfiguracionData() {
    const { user, sessionId, updateUser, replaceSession, logout } = useAuth();

    const [preview, setPreview] = useState('');
    const [nombreVisible, setNombreVisible] = useState(t('configuracion.user'));

    useEffect(() => {
        if (!user) return;
        setPreview(user.avatar || '');
        setNombreVisible(user.name || user.nombre || t('configuracion.user'));
    }, [user]);

    const loadPlan = usePlanStore((s) => s.loadPlan);
    const { isPaid, bonus, limits, usage, referrals } = usePlan();

    useEffect(() => {
        if (sessionId) loadPlan(sessionId);
    }, [sessionId, loadPlan]);

    const [hasPassword, setHasPassword] = useState(null);

    useEffect(() => {
        if (!sessionId) return undefined;
        let active = true;
        fetchPasswordStatus(sessionId)
            .then((status) => {
                if (active) setHasPassword(status.has_password);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [sessionId]);

    const guardarPassword = useCallback(
        async (passwords) => {
            const status = await updatePassword(passwords, sessionId);
            setHasPassword(status.has_password);
            replaceSession(status.session_id);
        },
        [sessionId, replaceSession],
    );

    const cerrarTodasLasSesiones = useCallback(async () => {
        await revokeAllSessions(sessionId);
        logout();
    }, [sessionId, logout]);

    const googleReauthAvailable = Boolean(auth);

    const eliminarCuenta = useCallback(
        async ({ password } = {}) => {
            const credentials = hasPassword
                ? { password }
                : { idToken: await reauthenticateWithGoogle() };
            await deleteAccount(credentials, sessionId);
            if (auth) signOut(auth).catch(() => {});
            logout();
            useSnackbarStore.getState().show(t('configuracion.deleteAccountDone'));
        },
        [hasPassword, sessionId, logout],
    );

    const monedaActual = CURRENCY_VALUES.includes(user?.preferred_currency)
        ? user.preferred_currency
        : Currency.ARS;

    const sueldoActual = user?.sueldo ?? '';
    const sueldoMonedaActual = CURRENCY_VALUES.includes(user?.sueldo_currency)
        ? user.sueldo_currency
        : monedaActual;

    const guardarMoneda = useCallback(
        async (moneda) => {
            if (!user?.id) throw new Error(t('configuracion.userIdNotFound'));

            const updated = await updatePreferredCurrency(moneda, sessionId);
            updateUser({ ...updated, preferred_currency: moneda, monedaPreferida: moneda });
        },
        [user, sessionId, updateUser],
    );

    const guardarSueldo = useCallback(
        async (sueldoNumber, sueldoCurrency) => {
            if (!user?.id) throw new Error(t('configuracion.userIdNotFound'));

            const updated = await updateSueldo(sueldoNumber, sueldoCurrency, sessionId);
            updateUser({ ...updated, sueldo: sueldoNumber, sueldo_currency: sueldoCurrency });
        },
        [user, sessionId, updateUser],
    );

    const borrarSueldo = useCallback(async () => {
        if (!user?.id) throw new Error(t('configuracion.userIdNotFound'));

        const updated = await clearSueldo(sessionId);
        updateUser({ ...updated, sueldo: null, sueldo_currency: null });
    }, [user, sessionId, updateUser]);

    return {
        user,
        preview,
        nombreVisible,
        monedaActual,
        sueldoActual,
        sueldoMonedaActual,
        guardarMoneda,
        guardarSueldo,
        borrarSueldo,
        hasPassword,
        guardarPassword,
        cerrarTodasLasSesiones,
        googleReauthAvailable,
        eliminarCuenta,
        plan: { isPaid, bonus, limits, usage, referrals },
    };
}
