import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  SafeAreaView,
} from 'react-native';

import useLocation from '../hooks/useLocation';
import useAccelerometer from '../hooks/useAccelerometer';

import NoticeBanner from '../components/sensors/NoticeBanner';
import LocationMap from '../components/sensors/LocationMap';
import MetricCard from '../components/sensors/MetricCard';
import AccelerometerValues from '../components/sensors/AccelerometerValues';
import ShakeBanner from '../components/sensors/ShakeBanner';
import SessionSummary from '../components/sensors/SessionSummary';

export default function SensorsScreen({ navigation, nombreCurso = 'Educación Física' }) {
  const gps = useLocation();
  const sensor = useAccelerometer();

  const [active, setActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [starting, setStarting] = useState(false);

  // Reiniciar sesión temporal
  const resetSession = () => {
    gps.resetTracking();
    sensor.reset();
    setFinished(false);
    setActive(false);
  };

  // Iniciar actividad
  const startSession = async () => {
    if (starting || active) return;

    setStarting(true);

    try {
      const started = await gps.startTracking();

      if (!started) return;

      sensor.start();
      setFinished(false);
      setActive(true);
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'No se pudo iniciar la actividad.'
      );
    } finally {
      setStarting(false);
    }
  };

  // Finalizar actividad
  const finishSession = () => {
    gps.stopTracking();
    sensor.stop();

    setActive(false);
    setFinished(true);

    Alert.alert(
      'Actividad finalizada',
      'Puedes tomar una captura de pantalla del resumen si necesitas mostrar tus resultados. Los datos son temporales y no se guardarán.'
    );
  };

  // Limpiar sensores al abandonar la pantalla
  useEffect(() => {
    return () => {
      gps.stopTracking();
      sensor.stop();
    };
  }, [gps.stopTracking, sensor.stop]);

  // Velocidad en km/h
  const speedKmh =
    gps.speed == null
      ? '—'
      : (gps.speed * 3.6).toFixed(1);

  // Salir de la miniaplicación
  const confirmExit = () => {
    Alert.alert(
      'Salir de la actividad',
      'Los datos temporales de esta sesión se eliminarán. ¿Deseas continuar?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {/* ENCABEZADO */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={confirmExit}
        >
          <Text style={styles.backText}>
            ‹ Volver al curso
          </Text>
        </TouchableOpacity>

        <Text style={styles.eyebrow}>
          MINIAPLICACIÓN INTERACTIVA
        </Text>

        <Text style={styles.title}>
          Explorando el movimiento
        </Text>

        <Text style={styles.subtitle}>
          {nombreCurso} · GPS y acelerómetro
        </Text>

        {/* AVISO DE PRIVACIDAD */}
        <NoticeBanner>
          Al salir de esta pantalla, los datos de la actividad
          se eliminarán. Si necesitas conservar evidencia,
          toma una captura de pantalla antes de salir.
        </NoticeBanner>

        {/* UBICACIÓN */}
        <View style={styles.sectionRow}>
          <Text style={styles.heading}>
            Mi ubicación
          </Text>

          <Text style={styles.status}>
            {active ? '● En actividad' : '○ Detenido'}
          </Text>
        </View>

        {/* MAPA */}
                
        <View style={styles.mapBox}>
          {gps.loading ? (
            <ActivityIndicator size="large" color="#2563EB" />
          ) : gps.coords ? (
            <LocationMap
              coords={gps.coords}
              route={gps.route}
              permission={gps.permission}
            />
          ) : (
            <Text style={{ color: '#475467', textAlign: 'center' }}>
              {gps.permission
                ? 'No se pudo obtener tu ubicación.'
                : 'Debes permitir el acceso al GPS.'}
            </Text>
          )}
        </View>

        {/* PERMISO DE UBICACIÓN */}
        {!gps.permission && !gps.loading && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={gps.requestPermission}
          >
            <Text style={styles.secondaryText}>
              Permitir acceso a ubicación
            </Text>
          </TouchableOpacity>
        )}

        {/* INDICADORES */}
        <View style={styles.metrics}>
          <MetricCard
            value={(gps.distance / 1000).toFixed(3)}
            label="Distancia (km)"
          />

          <MetricCard
            value={speedKmh}
            label="Velocidad (km/h)"
          />

          <MetricCard
            value={sensor.movements}
            label="Movimientos bruscos"
          />
        </View>

        {/* ACELERÓMETRO */}
        <Text style={styles.heading}>
          Acelerómetro
        </Text>

        <AccelerometerValues
          values={sensor.values}
        />

        <ShakeBanner
          active={sensor.shakeActive}
          lastMovement={sensor.lastMovement}
        />

        {/* CONTROLES */}
        <View style={styles.actions}>
          {!active ? (
            <TouchableOpacity
              style={[
                styles.primaryButton,
                (gps.loading || starting) && styles.disabled,
              ]}
              disabled={gps.loading || starting}
              onPress={finished ? resetSession : startSession}
            >
              {starting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryText}>
                  {finished
                    ? 'Limpiar resumen'
                    : 'Iniciar actividad'}
                </Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={finishSession}
            >
              <Text style={styles.secondaryText}>
                Finalizar actividad
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* RESUMEN */}
        <SessionSummary
          visible={finished}
          distance={gps.distance}
          movements={sensor.movements}
          points={gps.route.length}
        />

        {/* AVISO DE SALIDA */}
        <NoticeBanner type="warning">
          Al salir de esta pantalla, la sesión temporal se elimina
          automáticamente. Si necesitas conservar evidencia,
          toma una captura de pantalla con los controles normales
          de tu celular antes de salir.
        </NoticeBanner>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },

  scroll: {
    flex: 1,
  },

  container: {
    padding: 16,
    paddingBottom: 32,
  },

  backButton: {
    marginBottom: 18,
    paddingVertical: 8,
  },

  backText: {
    color: '#2563EB',
    fontSize: 15,
    fontWeight: '700',
  },

  eyebrow: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  title: {
    color: '#172033',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 5,
  },

  subtitle: {
    color: '#667085',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 14,
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },

  heading: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 17,
    marginBottom: 9,
  },

  status: {
    color: '#667085',
    fontSize: 11,
    fontWeight: '700',
  },

  mapBox: {
    height: 380,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },

  metrics: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 13,
  },

  actions: {
    marginTop: 17,
  },

  primaryButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  primaryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },

  secondaryButton: {
    backgroundColor: '#E8EEF9',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 11,
  },

  secondaryText: {
    color: '#1D4ED8',
    fontWeight: '800',
  },

  disabled: {
    opacity: 0.5,
  },
});
