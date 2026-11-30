import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SessionSummary({ visible, distance, movements, points }) {
  if (!visible) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Resumen temporal de la sesión</Text>
      <Text style={styles.text}>Distancia: {Math.round(distance)} m</Text>
      <Text style={styles.text}>Movimientos detectados: {movements}</Text>
      <Text style={styles.text}>Puntos del recorrido: {points}</Text>
      <Text style={styles.note}>Este resumen solo permanece en pantalla. No se guarda en el servidor ni en el almacenamiento del dispositivo.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 15, marginTop: 14, elevation: 1 },
  title: { color: '#172033', fontSize: 14, fontWeight: '800', marginBottom: 7 },
  text: { color: '#344054', fontSize: 12, marginTop: 4 },
  note: { color: '#667085', fontSize: 11, lineHeight: 16, marginTop: 9 },
});
