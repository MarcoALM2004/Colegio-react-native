import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AccelerometerValues({ values }) {
  return (
    <View style={styles.card}>
      {['x', 'y', 'z'].map((axis) => (
        <View key={axis} style={styles.row}>
          <Text style={styles.label}>Eje {axis.toUpperCase()}</Text>
          <Text style={styles.value}>{Number(values?.[axis] || 0).toFixed(2)} G</Text>
        </View>
      ))}
      <Text style={styles.helper}>
        Valores aproximados en G. El acelerómetro detecta cambios de movimiento; no es un contador de pasos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 15, elevation: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E4E7EC' },
  label: { color: '#475467', fontWeight: '700' },
  value: { color: '#172033', fontWeight: '700' },
  helper: { color: '#667085', fontSize: 11, lineHeight: 16, marginTop: 9 },
});
