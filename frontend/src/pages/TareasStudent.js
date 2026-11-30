import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { listarMisCursos } from '../service/cursosService';
import { listarTareas } from '../service/contenidoCursoService';
import { Page, Card, Icon, colors } from '../components/StudentUI';

const filters = ['Todas', 'Pendiente', 'Entregada', 'Vencida'];

const formatDate = (value) => {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return date.toLocaleDateString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const getStatus = (task) => {
  if (task.entregada) return 'Entregada';
  if (task.fechaEntrega) {
    const due = new Date(task.fechaEntrega);
    if (!Number.isNaN(due.getTime()) && due.getTime() < Date.now()) {
      return 'Vencida';
    }
  }
  return 'Pendiente';
};

export default function TareasStudent() {
  const [filter, setFilter] = useState('Todas');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const loadTasks = async () => {
        setLoading(true);
        setError('');
        try {
          const courses = await listarMisCursos();
          const results = await Promise.allSettled(
            (Array.isArray(courses) ? courses : []).map(async (course) => {
              const courseTasks = await listarTareas(course.id);
              return (Array.isArray(courseTasks) ? courseTasks : []).map((task) => ({
                ...task,
                cursoNombre: course.nombre || 'Curso',
                cursoId: course.id,
              }));
            })
          );

          const failed = results.some((result) => result.status === 'rejected');
          const loadedTasks = results
            .filter((result) => result.status === 'fulfilled')
            .flatMap((result) => result.value)
            .map((task) => ({ ...task, estado: getStatus(task) }))
            .sort((a, b) => {
              const dateA = a.fechaEntrega ? new Date(a.fechaEntrega).getTime() : Infinity;
              const dateB = b.fechaEntrega ? new Date(b.fechaEntrega).getTime() : Infinity;
              return dateA - dateB;
            });

          if (active) {
            setTasks(loadedTasks);
            if (failed) setError('Algunas tareas no pudieron cargarse. Desliza o vuelve a entrar para actualizar.');
          }
        } catch (e) {
          if (active) {
            setTasks([]);
            setError(e?.message || 'No se pudieron cargar las tareas.');
          }
        } finally {
          if (active) setLoading(false);
        }
      };

      loadTasks();
      return () => { active = false; };
    }, [])
  );

  const shown = useMemo(
    () => filter === 'Todas' ? tasks : tasks.filter((task) => task.estado === filter),
    [filter, tasks]
  );

  return (
    <Page title="Mis Tareas" subtitle="Revisa las tareas publicadas por tus profesores.">
      <View style={styles.filters}>
        {filters.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.chip, filter === item && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card style={styles.card}>
        {loading ? (
          <View style={styles.message}>
            <ActivityIndicator color={colors.blue} />
            <Text style={styles.empty}>Cargando tus tareas...</Text>
          </View>
        ) : shown.length > 0 ? (
          shown.map((task, index) => (
            <View key={`${task.cursoId}-${task.id}`} style={[styles.row, index > 0 && styles.line]}>
              <Icon name="document-text-outline" color={colors.blue} />
              <View style={styles.grow}>
                <Text style={styles.name}>{task.titulo || 'Tarea sin título'}</Text>
                <Text style={styles.sub}>
                  {task.cursoNombre} · Entrega: {formatDate(task.fechaEntrega)}
                </Text>
                {!!task.descripcion && (
                  <Text style={styles.description} numberOfLines={2}>{task.descripcion}</Text>
                )}
              </View>
              <Text style={[
                styles.status,
                task.estado === 'Vencida' ? styles.late :
                  task.estado === 'Entregada' ? styles.done : styles.wait,
              ]}>
                {task.estado}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.message}>
            <Text style={styles.empty}>
              {error || (tasks.length === 0
                ? 'Todavía no hay tareas publicadas en tus cursos.'
                : 'No hay tareas en esta categoría.')}
            </Text>
          </View>
        )}
        {!!error && tasks.length > 0 && <Text style={styles.warning}>{error}</Text>}
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingVertical: 8, paddingHorizontal: 13, borderRadius: 9, backgroundColor: '#FFFFFF' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: 12, color: '#718096' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  card: { padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 15 },
  line: { borderTopWidth: 1, borderTopColor: '#EEF1F5' },
  grow: { flex: 1 },
  name: { fontSize: 13, fontWeight: '700', color: colors.text },
  sub: { fontSize: 11, color: colors.muted, marginTop: 4 },
  description: { fontSize: 11, color: colors.muted, marginTop: 5 },
  status: { fontSize: 10, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7, overflow: 'hidden' },
  wait: { color: '#C27607', backgroundColor: '#FFF4DD' },
  done: { color: '#16803D', backgroundColor: '#E3F7EA' },
  late: { color: '#D22C3A', backgroundColor: '#FFE9EC' },
  message: { padding: 18, alignItems: 'center', gap: 8 },
  empty: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  warning: { fontSize: 11, color: '#B7791F', paddingHorizontal: 15, paddingBottom: 12 },
});
