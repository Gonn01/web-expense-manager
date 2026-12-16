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
    const { user, token, updateUser, replaceToken, logout } = useAuth();

    const [preview, setPreview] = useState('');
    const [nombreVisible, setNombreVisible] = useState(t('configuracion.user'));

    useEffect(() => {
        if (!user) return;
        setPreview(user.avatar || '');
        setNombreVisible(user.name || user.nombre || t('configuracion.user'));
    }, [user]);

    const loadPlan = usePlanStore((s) => s.loadPlan);
    const { isPaid, limits, usage } = usePlan();

    useEffect(() => {
        if (token) loadPlan(token);
    }, [token, loadPlan]);

    const [hasPassword, setHasPassword] = useState(null);

    useEffect(() => {
        if (!token) return undefined;
        let active = true;
        fetchPasswordStatus(token)
            .then((status) => {
                if (active) setHasPassword(status.has_password);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [token]);

    const guardarPassword = useCallback(
        async (passwords) => {
            const status = await updatePassword(passwords, token);
            setHasPassword(status.has_password);
            replaceToken(status.token);
        },
        [token, replaceToken],
    );

    const cerrarTodasLasSesiones = useCallback(async () => {
        await revokeAllSessions(token);
        logout();
    }, [token, logout]);

    const googleReauthAvailable = Boolean(auth);

    const eliminarCuenta = useCallback(
        async ({ password } = {}) => {
            const credentials = hasPassword
                ? { password }
                : { idToken: await reauthenticateWithGoogle() };
            await deleteAccount(credentials, token);
            if (auth) signOut(auth).catch(() => {});
            logout();
            useSnackbarStore.getState().show(t('configuracion.deleteAccountDone'));
        },
        [hasPassword, token, logout],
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

            const updated = await updatePreferredCurrency(moneda, token);
            updateUser({ ...updated, preferred_currency: moneda, monedaPreferida: moneda });
        },
        [user, token, updateUser],
    );

    const guardarSueldo = useCallback(
        async (sueldoNumber, sueldoCurrency) => {
            if (!user?.id) throw new Error(t('configuracion.userIdNotFound'));

            const updated = await updateSueldo(sueldoNumber, sueldoCurrency, token);
            updateUser({ ...updated, sueldo: sueldoNumber, sueldo_currency: sueldoCurrency });
        },
        [user, token, updateUser],
    );

    const borrarSueldo = useCallback(async () => {
        if (!user?.id) throw new Error(t('configuracion.userIdNotFound'));

        const updated = await clearSueldo(token);
        updateUser({ ...updated, sueldo: null, sueldo_currency: null });
    }, [user, token, updateUser]);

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
        plan: { isPaid, limits, usage },
    };
}
