import { useCallback, useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';

const SHAKE_THRESHOLD = 1.5;
const SHAKE_COOLDOWN = 1200;

export default function useAccelerometer() {
  const [values, setValues] = useState({ x: 0, y: 0, z: 0 });
  const [movements, setMovements] = useState(0);
  const [lastMovement, setLastMovement] = useState('');
  const [shakeActive, setShakeActive] = useState(false);
  const subscription = useRef(null);
  const lastShakeAt = useRef(0);

  const start = useCallback(() => {
    if (subscription.current) return;
    Accelerometer.setUpdateInterval(250);
    subscription.current = Accelerometer.addListener((reading) => {
      setValues(reading);
      const magnitude = Math.sqrt(
        reading.x ** 2 + reading.y ** 2 + reading.z ** 2
      );
      const now = Date.now();
      const moving = magnitude > SHAKE_THRESHOLD;
      setShakeActive(moving);

      if (moving && now - lastShakeAt.current > SHAKE_COOLDOWN) {
        lastShakeAt.current = now;
        setMovements((count) => count + 1);
        setLastMovement(new Date().toLocaleTimeString());
      }
    });
  }, []);

  const stop = useCallback(() => {
    subscription.current?.remove();
    subscription.current = null;
    setShakeActive(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    lastShakeAt.current = 0;
    setValues({ x: 0, y: 0, z: 0 });
    setMovements(0);
    setLastMovement('');
  }, [stop]);

  useEffect(() => () => stop(), [stop]);

  return { values, movements, lastMovement, shakeActive, start, stop, reset };
}
