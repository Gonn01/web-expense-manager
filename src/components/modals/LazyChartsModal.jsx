import { lazy, Suspense } from 'react';

const ChartsModal = lazy(() => import('./ChartsModal'));

export default function LazyChartsModal(props) {
    return (
        <Suspense fallback={null}>
            <ChartsModal {...props} />
        </Suspense>
    );
}
