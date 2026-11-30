
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import * as Location from 'expo-location';

const calcularDistancia = (a, b) => {
  const rad = (n) => (n * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

export default function useLocation() {
  const [permission, setPermission] = useState(false);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState(null);
  const [route, setRoute] = useState([]);
  const [distance, setDistance] = useState(0);
  const [speed, setSpeed] = useState(null);

  const subscription = useRef(null);
  const previousPoint = useRef(null);
  const routeRef = useRef([]);
  const distanceRef = useRef(0);

  const requestPermission = useCallback(async () => {
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      const granted = result.status === 'granted';

      setPermission(granted);

      if (!granted) {
        Alert.alert(
          'Permiso necesario',
          'Permite el acceso a la ubicación mientras utilizas EduConnect para registrar el recorrido.'
        );
      }

      return granted;
    } catch {
      Alert.alert(
        'Error',
        'No se pudo solicitar el permiso de ubicación.'
      );
      return false;
    }
  }, []);

  // Solicitar permiso y obtener ubicación al abrir la pantalla.
  useEffect(() => {
    let mounted = true;

    const initializeLocation = async () => {
      const granted = await requestPermission();

      if (granted) {
        try {
          const result = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });

          if (mounted) {
            setCoords(result.coords);
            setSpeed(
              Number.isFinite(result.coords.speed) &&
              result.coords.speed >= 0
                ? result.coords.speed
                : null
            );
          }
        } catch {
          if (mounted) {
            Alert.alert(
              'GPS no disponible',
              'Activa la ubicación del teléfono e inténtalo nuevamente.'
            );
          }
        }
      }

      if (mounted) setLoading(false);
    };

    initializeLocation();

    return () => {
      mounted = false;
      subscription.current?.remove();
    };
  }, [requestPermission]);

  const startTracking = useCallback(async () => {
    let granted = permission;

    if (!granted) {
      granted = await requestPermission();
    }

    if (!granted) return false;

    try {
      subscription.current?.remove();

      const first = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const initialPoint = {
        latitude: first.coords.latitude,
        longitude: first.coords.longitude,
      };

      previousPoint.current = initialPoint;
      routeRef.current = [initialPoint];
      distanceRef.current = 0;

      setRoute([initialPoint]);
      setDistance(0);
      setCoords(first.coords);
      setSpeed(
        Number.isFinite(first.coords.speed) && first.coords.speed >= 0
          ? first.coords.speed
          : null
      );

      subscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (result) => {
          const current = result.coords;

          const point = {
            latitude: current.latitude,
            longitude: current.longitude,
          };

          if (previousPoint.current) {
            const segment = calcularDistancia(
              previousPoint.current,
              point
            );

            // Evitar saltos GPS poco realistas.
            if (segment >= 2 && segment <= 100) {
              distanceRef.current += segment;
              setDistance(distanceRef.current);

              previousPoint.current = point;
              routeRef.current = [...routeRef.current, point];
              setRoute(routeRef.current);
            }
          }

          setCoords(current);
          setSpeed(
            Number.isFinite(current.speed) && current.speed >= 0
              ? current.speed
              : null
          );
        }
      );

      return true;
    } catch {
      subscription.current?.remove();
      subscription.current = null;

      Alert.alert(
        'No se pudo iniciar el GPS',
        'Comprueba que la ubicación del teléfono esté activada e inténtalo nuevamente.'
      );

      return false;
    }
  }, [permission, requestPermission]);

  const stopTracking = useCallback(() => {
    subscription.current?.remove();
    subscription.current = null;
  }, []);

  const resetTracking = useCallback(() => {
    stopTracking();

    previousPoint.current = null;
    routeRef.current = [];
    distanceRef.current = 0;

    setRoute([]);
    setDistance(0);
    setCoords(null);
    setSpeed(null);
  }, [stopTracking]);

  useEffect(() => {
    return () => stopTracking();
  }, [stopTracking]);

  return {
    permission,
    loading,
    coords,
    route,
    distance,
    speed,
    requestPermission,
    startTracking,
    stopTracking,
    resetTracking,
  };
}
