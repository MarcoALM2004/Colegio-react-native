import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ShakeBanner({ active, lastMovement }) {
  if (!active && !lastMovement) return null;
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{active ? 'Movimiento detectado' : 'Último movimiento detectado'}</Text>
      {!!lastMovement && <Text style={styles.text}>{lastMovement}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: '#FFF4E5', borderRadius: 12, padding: 12, marginTop: 10 },
  title: { color: '#B45309', fontSize: 12, fontWeight: '800' },
  text: { color: '#92400E', fontSize: 12, marginTop: 3 },
});
