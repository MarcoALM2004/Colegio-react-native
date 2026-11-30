import React, { useCallback, useMemo, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { listarMisCursos } from '../service/cursosService';
import { listarTareas, listarEntregas } from '../service/contenidoCursoService';

const formatDate = (value) => {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function TareasTeacher() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [courseFilter, setCourseFilter] = useState('Todos los cursos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const courses = await listarMisCursos();
        const results = await Promise.allSettled((Array.isArray(courses) ? courses : []).map(async (course) => {
          const courseTasks = await listarTareas(course.id);
          return Promise.all((Array.isArray(courseTasks) ? courseTasks : []).map(async (task) => {
            let deliveries = [];
            try {
              const response = await listarEntregas(course.id, task.id);
              deliveries = Array.isArray(response) ? response : [];
            } catch (_) {
              // La tarea se muestra aunque el endpoint de entregas no esté disponible.
            }
            return {
              ...task,
              courseId: course.id,
              courseName: course.nombre || 'Curso',
              delivered: deliveries.length,
              total: Number(course.alumnos || course.cantidadEstudiantes || 0),
              status: task.fechaEntrega && new Date(task.fechaEntrega).getTime() < Date.now() ? 'Vencida' : 'Publicada',
            };
          }));
        }));
        const failed = results.some((item) => item.status === 'rejected');
        const loaded = results.filter((item) => item.status === 'fulfilled').flatMap((item) => item.value)
          .sort((a, b) => new Date(a.fechaEntrega || '9999-12-31') - new Date(b.fechaEntrega || '9999-12-31'));
        if (active) {
          setTasks(loaded);
          if (failed) setError('Algunas tareas no pudieron cargarse. Vuelve a entrar para actualizar.');
        }
      } catch (e) {
        if (active) { setTasks([]); setError(e?.message || 'No se pudieron cargar las tareas.'); }
      } finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, []));

  const courses = useMemo(() => [...new Set(tasks.map((task) => task.courseName))], [tasks]);
  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesStatus = statusFilter === 'Todas' || (statusFilter === 'Publicadas' && task.status === 'Publicada') || (statusFilter === 'Vencidas' && task.status === 'Vencida');
    const matchesCourse = courseFilter === 'Todos los cursos' || task.courseName === courseFilter;
    return matchesStatus && matchesCourse;
  }), [tasks, statusFilter, courseFilter]);

  const renderTask = (task) => (
    <View key={`${task.courseId}-${task.id}`} style={styles.taskCard}>
      <Text style={styles.cardTitle}>{task.titulo || 'Tarea sin título'}</Text>
      <Text style={styles.cardCourse}>{task.courseName}</Text>
      {!!task.descripcion && <Text style={styles.description}>{task.descripcion}</Text>}
      <View style={styles.details}>
        <View style={styles.detail}><Text style={styles.label}>Entrega</Text><Text style={styles.value}>{formatDate(task.fechaEntrega)}</Text></View>
        <View style={styles.detail}><Text style={styles.label}>Estado</Text><Text style={[styles.status, task.status === 'Vencida' ? styles.late : styles.published]}>{task.status}</Text></View>
        <View style={styles.detail}><Text style={styles.label}>Entregas</Text><Text style={styles.value}>{task.delivered}/{task.total || '—'}</Text></View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.heading}>Tareas</Text><Text style={styles.subtitle}>Revisa las tareas que has publicado en tus cursos.</Text></View>
      <View style={styles.filters}>
        <View style={styles.filterGroup}><Text style={styles.filterLabel}>Estado</Text><View style={styles.pickerContainer}><Picker selectedValue={statusFilter} onValueChange={setStatusFilter} style={styles.picker}>
          <Picker.Item label="Todas" value="Todas" /><Picker.Item label="Publicadas" value="Publicadas" /><Picker.Item label="Vencidas" value="Vencidas" />
        </Picker></View></View>
        <View style={styles.filterGroup}><Text style={styles.filterLabel}>Curso</Text><View style={styles.pickerContainer}><Picker selectedValue={courseFilter} onValueChange={setCourseFilter} style={styles.picker}>
          <Picker.Item label="Todos los cursos" value="Todos los cursos" />{courses.map((course) => <Picker.Item key={course} label={course} value={course} />)}
        </Picker></View></View>
      </View>
      {loading ? <View style={styles.message}><ActivityIndicator color="#2563EB" /><Text style={styles.empty}>Cargando tareas de tus cursos...</Text></View> : (
        <View style={styles.list}>{filteredTasks.map(renderTask)}{filteredTasks.length === 0 && <Text style={styles.empty}>{error || (tasks.length === 0 ? 'Todavía no has publicado tareas en tus cursos.' : 'No hay tareas para este filtro.')}</Text>}</View>
      )}
      {!!error && tasks.length > 0 && <Text style={styles.warning}>{error}</Text>}
      <Text style={styles.resultCount}>{filteredTasks.length} tarea(s)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minWidth: 0, width: '100%', padding: 20, backgroundColor: '#F8FAFC', alignSelf: 'stretch' },
  header: { marginBottom: 20 },
  heading: { fontSize: 25, fontWeight: '700', color: '#172554' },
  subtitle: { fontSize: 13, color: '#64748B', marginTop: 4 },
  filters: { flexDirection: 'row', gap: 14, marginBottom: 18, flexWrap: 'wrap' },
  filterGroup: { flex: 1, minWidth: 180 },
  filterLabel: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 },
  pickerContainer: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, overflow: 'hidden' },
  picker: { height: 48, color: '#334155' },
  list: { gap: 12 },
  taskCard: { backgroundColor: '#FFFFFF', borderRadius: 13, padding: 16, borderWidth: 1, borderColor: '#E8EDF4' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#172554' },
  cardCourse: { fontSize: 12, color: '#2563EB', marginTop: 5 },
  description: { fontSize: 12, color: '#64748B', marginTop: 8 },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: 22, marginTop: 14 },
  detail: { minWidth: 82 },
  label: { fontSize: 10, color: '#94A3B8', marginBottom: 4 },
  value: { fontSize: 12, color: '#334155', fontWeight: '600' },
  status: { fontSize: 11, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, alignSelf: 'flex-start' },
  published: { color: '#047857', backgroundColor: '#D1FAE5' },
  late: { color: '#B91C1C', backgroundColor: '#FEE2E2' },
  message: { padding: 22, alignItems: 'center', gap: 9 },
  empty: { color: '#64748B', fontSize: 13, textAlign: 'center', padding: 18 },
  warning: { fontSize: 11, color: '#B7791F', marginTop: 10 },
  resultCount: { fontSize: 12, color: '#64748B', marginTop: 16, textAlign: 'right' },
});
