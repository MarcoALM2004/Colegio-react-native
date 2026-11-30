import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

import { apiRequest } from '../config/api';

// Configuración para mostrar notificaciones cuando la app está abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

let avisoExpoGoMostrado = false;

// Registrar el dispositivo para recibir notificaciones push.
export async function registrarNotificaciones(usuarioId) {
  if (!usuarioId || !Device.isDevice) return null;

  const permisos = await Notifications.getPermissionsAsync();
  let estado = permisos.status;
  if (estado !== 'granted') {
    const solicitado = await Notifications.requestPermissionsAsync();
    estado = solicitado.status;
  }
  if (estado !== 'granted') return null;

  const projectId =
    Constants.easConfig?.projectId ||
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    console.warn('Falta configurar EAS projectId para notificaciones push.');
    return null;
  }

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await apiRequest(`/api/notificaciones/dispositivo?usuarioId=${usuarioId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expoToken: token, plataforma: Platform.OS }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('educonnect', {
      name: 'EduConnect',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }
  return token;
}

// Obtener notificaciones del usuario desde el backend.
export async function obtenerNotificaciones(usuarioId) {
  return apiRequest(
    `/api/notificaciones?usuarioId=${usuarioId}`
  );
}

// Obtener cantidad de notificaciones no leídas.
export async function obtenerNoLeidas(usuarioId) {
  const respuesta = await apiRequest(
    `/api/notificaciones/no-leidas?usuarioId=${usuarioId}`
  );

  return respuesta.total || 0;
}

// Marcar una notificación como leída.
export async function marcarNotificacionLeida(id, usuarioId) {
  return apiRequest(
    `/api/notificaciones/${id}/leida?usuarioId=${usuarioId}`,
    {
      method: 'PUT',
    }
  );
}

// Marcar todas las notificaciones como leídas.
export async function marcarTodasLeidas(usuarioId) {
  return apiRequest(
    `/api/notificaciones/leer-todas?usuarioId=${usuarioId}`,
    {
      method: 'PUT',
    }
  );
}