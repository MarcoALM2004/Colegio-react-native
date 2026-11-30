
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { WebView } from 'react-native-webview';

const MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map {
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div id="map"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

  <script>
    const map = L.map('map', {
      zoomControl: true
    }).setView([-12.07225, -77.06303], 16);

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }
    ).addTo(map);

    let marker = null;
    let routeLine = null;
    let firstLocation = true;

    window.updateEduConnectMap = function(data) {
      if (!data || !data.coords) return;

      const lat = Number(data.coords.latitude);
      const lon = Number(data.coords.longitude);

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

      const position = [lat, lon];

      if (!marker) {
        marker = L.marker(position)
          .addTo(map)
          .bindPopup('Mi ubicación');
      } else {
        marker.setLatLng(position);
      }

      if (firstLocation) {
        map.setView(position, 17);
        firstLocation = false;
      }

      const points = (data.route || [])
        .filter(p =>
          Number.isFinite(Number(p.latitude)) &&
          Number.isFinite(Number(p.longitude))
        )
        .map(p => [
          Number(p.latitude),
          Number(p.longitude)
        ]);

      if (routeLine) {
        map.removeLayer(routeLine);
        routeLine = null;
      }

      if (points.length > 1) {
        routeLine = L.polyline(points, {
          color: '#2563EB',
          weight: 5
        }).addTo(map);
      }
    };

    setTimeout(() => map.invalidateSize(), 300);
  </script>
</body>
</html>
`;

export default function LocationMap({ coords, route = [] }) {
  const webRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || !coords || !webRef.current) return;

    const validRoute = Array.isArray(route) ? route : [];

    const payload = JSON.stringify({
      coords: {
        latitude: coords.latitude,
        longitude: coords.longitude
      },
      route: validRoute
    });

    webRef.current.injectJavaScript(
      `window.updateEduConnectMap(${payload}); true;`
    );
  }, [coords, route, ready]);

  if (!coords) {
    return (
      <View style={styles.loading}>
        <Text>Esperando ubicación GPS...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        source={{ html: MAP_HTML }}
        style={styles.map}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        onLoadEnd={() => setReady(true)}
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: '#FFFFFF'
  },
  map: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
