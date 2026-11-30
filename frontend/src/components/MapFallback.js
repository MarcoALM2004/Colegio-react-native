import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

export default function MapFallback({ coords, message }) {
  if (!coords) return null;

  const url = `https://www.openstreetmap.org/?mlat=${coords.latitude}&mlon=${coords.longitude}#map=17/${coords.latitude}/${coords.longitude}`;

  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        {message || 'No se pudo mostrar el mapa integrado.'}
      </Text>

      <Pressable onPress={() => Linking.openURL(url)} style={styles.button}>
        <Text style={styles.link}>Ver posición en OpenStreetMap</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 210,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  message: {
    color: '#374151',
    textAlign: 'center',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 12,
    borderRadius: 8,
  },
  link: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});