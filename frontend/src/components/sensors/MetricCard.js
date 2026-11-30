import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MetricCard({ value, label }) {
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 90, backgroundColor: '#FFFFFF', padding: 11, borderRadius: 13, elevation: 1 },
  value: { color: '#1D4ED8', fontSize: 20, fontWeight: '800' },
  label: { color: '#667085', fontSize: 10, marginTop: 4 },
});
