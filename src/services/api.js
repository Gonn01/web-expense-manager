import axios from 'axios';
import { WEB_CLIENT_HEADERS, sessionHeaders } from '@/services/session-headers';
import { normalizeApiError, notifyError } from '@/services/error-handler';
import { useDialogStore } from '@/store/use-dialog-store';
import useAuth from '@/store/use-auth-store';
import { markSessionExpired } from '@/utils/session-expired';
import { ENTITY_LINK_ERROR_CODES } from '@/utils/entity-link';
import { isInvalidEmailError } from '@/utils/email';
import { getActiveLanguage } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json', ...WEB_CLIENT_HEADERS },
});

const SILENT_PATHS = [
    '/auth/login',
    '/auth/register',
    '/auth/firebase-login',
    '/auth/resend-verification',
    '/auth/forgot-password',
];

let sessionExpiredHandled = false;

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const normalized = normalizeApiError(error);
        const url = error.config?.url ?? '';
        const silent =
            error.config?.meta?.silent ||
            error.config?.meta?.silentCodes?.includes(normalized.code) ||
            error.config?.meta?.silentWhen?.(normalized) ||
            SILENT_PATHS.some((p) => url.startsWith(p));

        if (normalized.status === 401 && !silent) {
            if (!sessionExpiredHandled) {
                sessionExpiredHandled = true;
                useAuth.getState().logout();
                if (window.location.pathname.startsWith('/login')) {
                    useDialogStore.getState().alert({
                        title: normalized.title,
                        message: normalized.message,
                        tone: normalized.tone,
                    });
                } else {
                    markSessionExpired();
                    window.location.assign('/login');
                }
            }
            return Promise.reject(normalized);
        }

        if (!silent) notifyError(normalized);
        return Promise.reject(normalized);
    },
);

export const register = async (userInfo) => {
    const { data } = await api.post('/auth/register', {
        ...userInfo,
        language: getActiveLanguage(),
    });
    return data.data;
};

export const resendVerification = async ({ email, password }) => {
    const { data } = await api.post('/auth/resend-verification', {
        email,
        password,
        language: getActiveLanguage(),
    });
    return data.data;
};

export const requestPasswordReset = async (email) => {
    const { data } = await api.post('/auth/forgot-password', {
        email,
        language: getActiveLanguage(),
    });
    return data.data;
};

export const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data.data;
};

export const loginWithFirebase = async (firebaseData) => {
    const { data } = await api.post('/auth/firebase-login', firebaseData);
    return data.data;
};

export const logout = async (sessionId) => {
    await api.post('/auth/logout', {}, { headers: sessionHeaders(sessionId) });
};

export const updatePreferredCurrency = async (preferredCurrency, sessionId) => {
    const { data } = await api.put(
        '/user/preferred-currency',
        { preferred_currency: preferredCurrency },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const updateSueldo = async (sueldo, sueldoCurrency, sessionId) => {
    const { data } = await api.put(
        '/user/sueldo',
        { sueldo, sueldo_currency: sueldoCurrency },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const clearSueldo = async (sessionId) => {
    const { data } = await api.delete('/user/sueldo', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchPlan = async (sessionId) => {
    const { data } = await api.get('/user/plan', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchPasswordStatus = async (sessionId) => {
    const { data } = await api.get('/user/password-status', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const updatePassword = async ({ currentPassword, newPassword }, sessionId) => {
    const { data } = await api.put(
        '/user/password',
        { current_password: currentPassword, new_password: newPassword },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const revokeAllSessions = async (sessionId) => {
    const { data } = await api.post(
        '/user/sessions/revoke',
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const deleteAccount = async ({ password, idToken }, sessionId) => {
    const { data } = await api.delete('/user', {
        data: { password, id_token: idToken },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const authorizeRealtimeChannel = async (socketId, channelName, sessionId) => {
    const { data } = await api.post(
        '/user/realtime-auth',
        { socket_id: socketId, channel_name: channelName },
        { headers: sessionHeaders(sessionId), meta: { silent: true } },
    );
    return data.data;
};

export const fetchDashboardData = async (sessionId, { entityId } = {}) => {
    const { data } = await api.get('/dashboard', {
        headers: sessionHeaders(sessionId),
        params: entityId == null ? undefined : { entity_id: entityId },
    });
    return data.data;
};

export const fetchFinancialEntities = async (sessionId) => {
    const { data } = await api.get('/entidades-financieras', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchFinancialEntityById = async (entityId, sessionId) => {
    const { data } = await api.get(`/entidades-financieras/${entityId}`, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchEntityExpenses = async (entityId, { estado, after, filters } = {}, sessionId) => {
    const { data } = await api.get(`/entidades-financieras/${entityId}/gastos`, {
        params: { estado, after: after ?? undefined, ...filters },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchEntityExpenseFirstPages = async (entityId, filters = {}, sessionId) => {
    const { data } = await api.get(`/entidades-financieras/${entityId}/gastos`, {
        params: { ...filters },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchEntityMovements = async (entityId, { before, from, to } = {}, sessionId) => {
    const { data } = await api.get(`/entidades-financieras/${entityId}/movements`, {
        params: { before: before ?? undefined, from, to },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const createEntity = async (entityData, sessionId) => {
    const { data } = await api.post('/entidades-financieras', entityData, {
        headers: sessionHeaders(sessionId),
        meta: entityData.email
            ? {
                  silentCodes: entityData.invitar ? [] : ENTITY_LINK_ERROR_CODES,
                  silentWhen: isInvalidEmailError,
              }
            : undefined,
    });
    return data.data;
};

export const updateFinancialEntity = async (id, name, sessionId) => {
    const { data } = await api.put(
        `/entidades-financieras/${id}`,
        { name },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const updateEntityMercadoPagoAlias = async (id, alias, sessionId) => {
    const { data } = await api.put(
        `/entidades-financieras/${id}/alias-mercado-pago`,
        { alias },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const deleteFinancialEntity = async (id, sessionId) => {
    const { data } = await api.delete(`/entidades-financieras/${id}`, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const restoreEntity = async (id, sessionId) => {
    const { data } = await api.put(
        `/entidades-financieras/${id}/restaurar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const vincularUsuarioEntidad = async (entityId, email, sessionId) => {
    const { data } = await api.put(
        `/entidades-financieras/${entityId}/vincular-usuario`,
        { email },
        {
            headers: sessionHeaders(sessionId),
            meta: {
                silentCodes: [ErrorCode.USER_EMAIL_NOT_FOUND],
                silentWhen: isInvalidEmailError,
            },
        },
    );
    return data.data;
};

export const inviteEntityUser = async (entityId, email, sessionId) => {
    const { data } = await api.post(
        `/entidades-financieras/${entityId}/invitacion`,
        { email },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const resendEntityInvitation = async (entityId, sessionId) => {
    const { data } = await api.post(
        `/entidades-financieras/${entityId}/invitacion/reenviar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const cancelEntityInvitation = async (entityId, sessionId) => {
    const { data } = await api.delete(`/entidades-financieras/${entityId}/invitacion`, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchInvitation = async (token) => {
    const { data } = await api.get(`/invitaciones/${encodeURIComponent(token)}`, {
        meta: {
            silentCodes: [ErrorCode.INVITATION_NOT_FOUND, ErrorCode.INVITATION_EXPIRED],
        },
    });
    return data.data;
};

export const desvincularUsuarioEntidad = async (entityId, sessionId) => {
    const { data } = await api.delete(`/entidades-financieras/${entityId}/vincular-usuario`, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const createGasto = async (payload, sessionId) => {
    const { data } = await api.post('/gastos', payload, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchGastoById = async (gastoId, sessionId) => {
    const { data } = await api.get(`/gastos/${gastoId}`, {
        headers: sessionHeaders(sessionId),
        meta: { silentCodes: [ErrorCode.EXPENSE_PAUSED] },
    });
    return data.data;
};

export const fetchGastoMovements = async (gastoId, { before, from, to } = {}, sessionId) => {
    const { data } = await api.get(`/gastos/${gastoId}/movements`, {
        params: { before: before ?? undefined, from, to },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const updateGasto = async (gastoId, payload, sessionId) => {
    const { data } = await api.put(`/gastos/${gastoId}`, payload, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const deleteGasto = async (gastoId, sessionId) => {
    await api.delete(`/gastos/${gastoId}`, {
        headers: sessionHeaders(sessionId),
    });
    return true;
};

export const pausarGasto = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/pausar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const reanudarGasto = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/reanudar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const restaurarGasto = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/restaurar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const compartirGasto = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/compartir`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const settleQuota = async (
    gastoId,
    sessionId,
    { direct = false, comment = null, quotas = 1, amount = null } = {},
) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/settle-quota`,
        {
            ...(direct && { direct: true }),
            ...(comment && { comment }),
            ...(quotas > 1 && { quotas }),
            ...(amount != null && { amount }),
        },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const postergarGasto = async (gastoId, postponed, sessionId) => {
    const { data } = await api.put(
        `/gastos/${gastoId}/postergar`,
        { postponed },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const favoritoGasto = async (gastoId, favorite, sessionId) => {
    const { data } = await api.put(
        `/gastos/${gastoId}/favorito`,
        { favorite },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const favoritoEntidad = async (entidadId, favorite, sessionId) => {
    const { data } = await api.put(
        `/entidades-financieras/${entidadId}/favorito`,
        { favorite },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const fetchCategories = async (sessionId) => {
    const { data } = await api.get('/categorias', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const createCategory = async (payload, sessionId) => {
    const { data } = await api.post('/categorias', payload, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const settleQuotasLote = async (ids, sessionId, { amounts = {} } = {}) => {
    const { data } = await api.post(
        `/gastos/settle-lote`,
        Object.keys(amounts).length ? { purchase_ids: ids, amounts } : { purchase_ids: ids },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const fetchSettlementSession = async (sessionId) => {
    const { data } = await api.get('/settlement/session', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const startSettlementSession = async (sessionId) => {
    const { data } = await api.post(
        '/settlement/session',
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const setSettlementItem = async ({ purchase_id, purchase_ids, checked }, sessionId) => {
    const body = purchase_ids ? { purchase_ids, checked } : { purchase_id, checked };
    const { data } = await api.put('/settlement/session/items', body, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const setSettlementPartial = async ({ entityId, currency, amount, name }, sessionId) => {
    const { data } = await api.put(
        '/settlement/session/partials',
        { entity_id: entityId, currency, amount, name },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const finishSettlementSession = async (sessionId) => {
    const { data } = await api.post(
        '/settlement/session/finish',
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const discardSettlementSession = async (sessionId) => {
    const { data } = await api.delete('/settlement/session', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchSettlementSnapshots = async ({ before, from, to } = {}, sessionId) => {
    const { data } = await api.get('/settlement/snapshots', {
        params: { before: before ?? undefined, from, to },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchChartHistory = async ({ limit, before, entityId } = {}, sessionId) => {
    const { data } = await api.get('/settlement/chart-history', {
        params: { limit, before: before ?? undefined, entity_id: entityId ?? undefined },
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchSettlementSnapshotById = async (id, sessionId) => {
    const { data } = await api.get(`/settlement/snapshots/${id}`, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchCompartidos = async (sessionId) => {
    const { data } = await api.get('/notificaciones/pendientes', {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const fetchNotificaciones = async ({ before } = {}, sessionId) => {
    const { data } = await api.get('/notificaciones', {
        params: before ? { before } : undefined,
        headers: sessionHeaders(sessionId),
        meta: { silentCodes: [ErrorCode.PLAN_NOTIFICATIONS_NOT_INCLUDED] },
    });
    return data.data;
};

export const marcarNotificacionLeida = async (id, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/${id}/leer`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const responderEliminacionNotificacion = async (id, eliminar, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/${id}/eliminar-gasto`,
        { eliminar },
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const marcarNotificacionesLeidas = async (sessionId) => {
    const { data } = await api.post(
        '/notificaciones/leer-todas',
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const aprobarCompartido = async (gastoId, payload, sessionId) => {
    const { data } = await api.post(`/notificaciones/pendientes/${gastoId}/aprobar`, payload, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const rechazarCompartido = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/${gastoId}/rechazar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const reintentarCompartido = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/${gastoId}/reintentar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const descartarCompartido = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/${gastoId}/descartar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const retirarCompartido = async (gastoId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/${gastoId}/retirar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const confirmarPago = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/confirmar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const rechazarPago = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/rechazar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const retirarPago = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/retirar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const aceptarReversion = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/reversion/aceptar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const rechazarReversion = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/reversion/rechazar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

const postEdicion = async (url, body, sessionId) => {
    const { data } = await api.post(url, body, {
        headers: sessionHeaders(sessionId),
    });
    return data.data;
};

export const solicitarEdicionCompartida = (gastoId, changes, sessionId) =>
    postEdicion(`/notificaciones/pendientes/gastos/${gastoId}/edicion`, changes, sessionId);

export const aprobarEdicionCompartida = (editId, sessionId) =>
    postEdicion(`/notificaciones/pendientes/ediciones/${editId}/aprobar`, {}, sessionId);

export const rechazarEdicionCompartida = (editId, sessionId) =>
    postEdicion(`/notificaciones/pendientes/ediciones/${editId}/rechazar`, {}, sessionId);

export const cancelarEdicionCompartida = (editId, sessionId) =>
    postEdicion(`/notificaciones/pendientes/ediciones/${editId}/cancelar`, {}, sessionId);

export const cancelarReversion = async (movementId, sessionId) => {
    const { data } = await api.post(
        `/notificaciones/pendientes/pagos/${movementId}/reversion/cancelar`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};

export const revertirPago = async (gastoId, movementId, sessionId) => {
    const { data } = await api.post(
        `/gastos/${gastoId}/pagos/${movementId}/revertir`,
        {},
        { headers: sessionHeaders(sessionId) },
    );
    return data.data;
};
