import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDialogStore } from '@/store/use-dialog-store';
import { useUIStore } from '@/store/use-ui-store';
import { useOnboardingStore } from '@/store/use-onboarding-store';
import { useConfiguracionData } from './use-configuracion-data';
import { getLanguagePreference, setLanguagePreference, t } from '@/i18n';
import { useSnackbarStore } from '@/store/use-snackbar-store';

export function useConfiguracionUI() {
    const {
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
        plan,
    } = useConfiguracionData();

    const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
    const [deletingAccount, setDeletingAccount] = useState(false);

    const onOpenDeleteAccount = () => setDeleteAccountOpen(true);
    const onCancelDeleteAccount = () => setDeleteAccountOpen(false);

    const onConfirmDeleteAccount = async (password) => {
        try {
            setDeletingAccount(true);
            await eliminarCuenta({ password });
        } catch (err) {
            if (!err.isApiError) console.error('Error eliminando la cuenta:', err.code ?? err);
            setDeletingAccount(false);
        }
    };

    const themeMode = useUIStore((s) => s.themeMode);
    const setThemeMode = useUIStore((s) => s.setThemeMode);
    const openOnboarding = useOnboardingStore((s) => s.openOnboarding);

    const onOpenTutorial = () => openOnboarding(user?.id);
    const requestTour = useOnboardingStore((s) => s.requestTour);
    const navigate = useNavigate();
    const onOpenTour = () => {
        requestTour();
        navigate('/app/dashboard');
    };

    const [moneda, setMoneda] = useState(monedaActual);
    const [sueldo, setSueldo] = useState(sueldoActual === '' ? '' : String(sueldoActual));
    const [sueldoMoneda, setSueldoMoneda] = useState(sueldoMonedaActual);
    const [loadingMoneda, setLoadingMoneda] = useState(false);
    const [loadingSueldo, setLoadingSueldo] = useState(false);
    const [loadingPassword, setLoadingPassword] = useState(false);
    const [languagePreference, setLanguagePreferenceState] = useState(getLanguagePreference);

    const onChangeLanguage = (preference) => {
        setLanguagePreference(preference);
        setLanguagePreferenceState(getLanguagePreference());
    };

    useEffect(() => {
        setMoneda(monedaActual);
    }, [monedaActual]);

    useEffect(() => {
        setSueldo(sueldoActual === '' ? '' : String(sueldoActual));
    }, [sueldoActual]);

    useEffect(() => {
        setSueldoMoneda(sueldoMonedaActual);
    }, [sueldoMonedaActual]);

    const showSnackbar = (message, type = 'success') =>
        useSnackbarStore.getState().show(message, type);

    const onSaveMoneda = async () => {
        try {
            setLoadingMoneda(true);
            await guardarMoneda(moneda);
            showSnackbar(t('configuracion.preferredCurrencyUpdated'));
        } catch (err) {
            console.error('Error guardando configuración:', err);
        } finally {
            setLoadingMoneda(false);
        }
    };

    const onSaveSueldo = async () => {
        const sueldoNumber = Number(sueldo);

        if (sueldo === '' || !Number.isFinite(sueldoNumber) || sueldoNumber < 0) {
            showSnackbar(t('configuracion.enterAValidSalaryANumberGreater'), 'error');
            return;
        }

        try {
            setLoadingSueldo(true);
            await guardarSueldo(sueldoNumber, sueldoMoneda);
            showSnackbar(t('configuracion.salaryUpdated'));
        } catch (err) {
            console.error('Error guardando sueldo:', err);
        } finally {
            setLoadingSueldo(false);
        }
    };

    const onClearSueldo = () =>
        useDialogStore.getState().confirm({
            title: t('configuracion.clearSalaryConfirmTitle'),
            message: t('configuracion.clearSalaryConfirmMessage'),
            tone: 'danger',
            confirmLabel: t('configuracion.clearSalary'),
            onConfirm: async () => {
                try {
                    await borrarSueldo();
                    showSnackbar(t('configuracion.salaryCleared'));
                } catch (err) {
                    console.error('Error borrando sueldo:', err);
                }
            },
        });

    const onSavePassword = async (passwords) => {
        try {
            setLoadingPassword(true);
            await guardarPassword(passwords);
            showSnackbar(t('configuracion.passwordUpdated'));
            return true;
        } catch (err) {
            console.error('Error guardando contraseña:', err.code);
            return false;
        } finally {
            setLoadingPassword(false);
        }
    };

    const onRevokeSessions = () =>
        useDialogStore.getState().confirm({
            title: t('configuracion.revokeSessionsConfirmTitle'),
            message: t('configuracion.revokeSessionsConfirmMessage'),
            tone: 'danger',
            confirmLabel: t('configuracion.revokeSessionsAction'),
            onConfirm: cerrarTodasLasSesiones,
        });

    return {
        plan,
        user,
        preview,
        nombreVisible,

        moneda,
        setMoneda,
        loadingMoneda,
        onSaveMoneda,

        sueldo,
        setSueldo,
        sueldoMoneda,
        setSueldoMoneda,
        loadingSueldo,
        onSaveSueldo,
        hasSueldo: sueldoActual !== '',
        onClearSueldo,

        hasPassword,
        loadingPassword,
        onSavePassword,
        onRevokeSessions,

        deleteAccountDialog: {
            open: deleteAccountOpen,
            loading: deletingAccount,
            hasPassword,
            googleAvailable: googleReauthAvailable,
            onSubmit: onConfirmDeleteAccount,
            onCancel: onCancelDeleteAccount,
        },
        onOpenDeleteAccount,

        themeMode,

        setThemeMode,

        languagePreference,
        onChangeLanguage,

        onOpenTutorial,
        onOpenTour,
    };
}
