import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NoticeBanner({ children, type = 'info' }) {
  return (
    <View style={[styles.box, type === 'warning' && styles.warning]}>
      <Text style={[styles.text, type === 'warning' && styles.warningText]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: '#EAF2FF', borderRadius: 12, padding: 13, marginBottom: 16 },
  warning: { backgroundColor: '#FFF7E6' },
  text: { color: '#244477', fontSize: 12, lineHeight: 18 },
  warningText: { color: '#8A5700' },
});
