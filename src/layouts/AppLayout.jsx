import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import MobileTopBar from '@/components/MobileTopBar';
import DesktopTopBar from '@/components/DesktopTopBar';
import { useMediaQuery, DESKTOP_QUERY } from '@/hooks/use-media-query';
import OnboardingDialog from '@/components/onboarding/OnboardingDialog';
import { useOnboardingAutoOpen } from '@/hooks/use-onboarding';
import useAuth from '@/store/use-auth-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useCategoriesStore } from '@/store/use-categories-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { usePlanStore } from '@/store/use-plan-store';
import { Suspense, useEffect } from 'react';
import Loader from '@/components/Loader';

export default function AppLayout() {
    const { sessionId } = useAuth();
    const { loadEntities } = useEntitiesStore();
    const { loadCategories } = useCategoriesStore();
    const loadSettlementSession = useSettlementStore((s) => s.loadSession);
    const loadPlan = usePlanStore((s) => s.loadPlan);
    const isDesktop = useMediaQuery(DESKTOP_QUERY);

    useOnboardingAutoOpen();

    useEffect(() => {
        if (sessionId) {
            loadEntities(sessionId);
            loadCategories(sessionId);
            loadSettlementSession();
            loadPlan(sessionId);
        }
    }, [loadEntities, loadCategories, loadSettlementSession, loadPlan, sessionId]);

    return (
        <div className="font-display bg-background-light dark:bg-background-dark">
            <div className="flex h-dvh w-full overflow-hidden">
                <Sidebar />

                <div className="flex flex-1 min-w-0 flex-col">
                    {isDesktop ? <DesktopTopBar /> : <MobileTopBar />}

                    <main className="flex-1 overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] flex flex-col px-3 py-4 sm:p-4 lg:p-5">
                        <div className="mx-auto max-w-7xl w-full flex-1 min-h-0 flex flex-col">
                            <Suspense fallback={<Loader />}>
                                <Outlet />
                            </Suspense>
                        </div>
                    </main>
                </div>
            </div>

            <OnboardingDialog />
        </div>
    );
}
