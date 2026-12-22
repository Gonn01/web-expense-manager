import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import GlobalFeedback from '@/components/GlobalFeedback';
import Loader from '@/components/Loader';
import { useThemeSync } from '@/hooks/use-theme-sync';
import Login from './pages/auth/Login/Login';
import Register from './pages/auth/Register/Register';
import ForgotPassword from './pages/auth/ForgotPassword/ForgotPassword';
import ProtectedRoute from './guards/ProtectedRoute';

const AppLayout = lazy(() => import('./layouts/AppLayout'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const EntidadesFinancieras = lazy(
    () => import('./pages/entidades_financieras/EntidadesFinancieras'),
);
const EntidadDetalle = lazy(() => import('./pages/detalle_entidad/DetalleEntidad'));
const DetalleGasto = lazy(() => import('./pages/detalle_gasto/DetalleGasto'));
const Configuracion = lazy(() => import('./pages/configuracion/Configuracion'));
const Compartidos = lazy(() => import('./pages/compartidos/Compartidos'));
const SettlementHistory = lazy(() => import('./pages/cuentas/SettlementHistory'));
const SettlementDetail = lazy(() => import('./pages/cuentas/SettlementDetail'));
const Privacidad = lazy(() => import('./pages/privacidad/Privacidad'));
const EliminarCuenta = lazy(() => import('./pages/eliminar_cuenta/EliminarCuenta'));
const Terminos = lazy(() => import('./pages/terminos/Terminos'));

export default function App() {
    useThemeSync();

    return (
        <>
            <GlobalFeedback />
            <Suspense fallback={<Loader />}>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/invitacion/:token" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/privacidad" element={<Privacidad />} />
                    <Route path="/eliminar-cuenta" element={<EliminarCuenta />} />
                    <Route path="/terminos" element={<Terminos />} />

                    <Route
                        path="/app/*"
                        element={
                            <ProtectedRoute>
                                <AppLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="settlement" element={<SettlementHistory />} />
                        <Route path="settlement/:id" element={<SettlementDetail />} />
                        <Route path="entidades" element={<EntidadesFinancieras />} />
                        <Route path="entidades/:id" element={<EntidadDetalle />} />
                        <Route path="gastos/:id" element={<DetalleGasto />} />
                        <Route path="compartidos" element={<Compartidos />} />
                        <Route
                            path="notificaciones"
                            element={<Navigate to="/app/compartidos" replace />}
                        />
                        <Route path="configuracion" element={<Configuracion />} />
                    </Route>
                </Routes>
            </Suspense>
        </>
    );
}
