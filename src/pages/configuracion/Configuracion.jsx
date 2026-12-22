import { AparienciaCard } from './components/AparienciaCard';
import { EliminarCuentaCard } from './components/EliminarCuentaCard';
import EliminarCuentaDialog from './components/EliminarCuentaDialog';
import { IdiomaCard } from './components/IdiomaCard';
import { PasswordCard } from './components/PasswordCard';
import { PerfilCard } from './components/PerfilCard';
import { PlanCard } from './components/PlanCard';
import { PreferenciasCard } from './components/PreferenciasCard';
import { PrivacidadCard } from './components/PrivacidadCard';
import { SesionesCard } from './components/SesionesCard';
import { SueldoCard } from './components/SueldoCard';
import { TerminosCard } from './components/TerminosCard';
import { TutorialCard } from './components/TutorialCard';
import { useConfiguracionUI } from './hooks/use-configuracion-ui';
import { t } from '@/i18n';

export default function Configuracion() {
    const {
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
        hasSueldo,
        onClearSueldo,

        hasPassword,
        loadingPassword,
        onSavePassword,
        onRevokeSessions,

        deleteAccountDialog,
        onOpenDeleteAccount,

        themeMode,

        setThemeMode,

        languagePreference,
        onChangeLanguage,

        onOpenTutorial,
        onOpenTour,
    } = useConfiguracionUI();

    return (
        <div className="sm:p-2 lg:p-6 flex flex-col gap-6">
            <header>
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                    {t('configuracion.accountSettings')}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    {t('configuracion.customizeYourDetailsAndBasicPreferences')}
                </p>
            </header>

            <section className="grid gap-6 md:grid-cols-2">
                <PerfilCard preview={preview} nombreVisible={nombreVisible} email={user?.email} />

                <PlanCard
                    isPaid={plan.isPaid}
                    bonus={plan.bonus}
                    limits={plan.limits}
                    usage={plan.usage}
                    referrals={plan.referrals}
                />

                <PreferenciasCard
                    moneda={moneda}
                    setMoneda={setMoneda}
                    loading={loadingMoneda}
                    onSave={onSaveMoneda}
                />

                <PasswordCard
                    hasPassword={hasPassword}
                    loading={loadingPassword}
                    onSave={onSavePassword}
                />

                <SesionesCard onRevokeSessions={onRevokeSessions} />

                <AparienciaCard themeMode={themeMode} setThemeMode={setThemeMode} />

                <IdiomaCard
                    languagePreference={languagePreference}
                    onChangeLanguage={onChangeLanguage}
                />

                <SueldoCard
                    sueldo={sueldo}
                    setSueldo={setSueldo}
                    moneda={sueldoMoneda}
                    setMoneda={setSueldoMoneda}
                    loading={loadingSueldo}
                    onSave={onSaveSueldo}
                    canClear={hasSueldo}
                    onClear={onClearSueldo}
                />

                <TutorialCard onOpenTutorial={onOpenTutorial} onOpenTour={onOpenTour} />

                <TerminosCard />

                <PrivacidadCard />

                <EliminarCuentaCard
                    onDeleteAccount={onOpenDeleteAccount}
                    disabled={hasPassword === null}
                />
            </section>

            <EliminarCuentaDialog {...deleteAccountDialog} />
        </div>
    );
}
