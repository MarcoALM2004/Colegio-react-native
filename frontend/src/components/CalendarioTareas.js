import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Page, Card, colors } from './StudentUI';
import { listarMisCursos } from '../service/cursosService';
import { listarCursosAdmin } from '../service/adminCursosService';
import { listarTareas } from '../service/contenidoCursoService';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const fechaDeTarea = (tarea) => {
  const valor = tarea.fechaEntrega || tarea.fecha_entrega || tarea.fecha;
  if (!valor) return null;
  if (Array.isArray(valor)) {
    const [y, m, d, h = 0, min = 0] = valor;
    return { date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, time: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}` };
  }
  const raw = String(valor);
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})(?:T|\s)?(\d{2}:\d{2})?/);
  return match ? { date: match[1], time: match[2] || 'Sin hora' } : null;
};

const nombreCurso = (curso) => curso.nombre || curso.nombreCurso || curso.titulo || `Curso ${curso.id}`;

export default function CalendarioTareas({ role = 'student' }) {
  const [mes, setMes] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [seleccion, setSeleccion] = useState(() => {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  });
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const cursos = role === 'admin' ? await listarCursosAdmin() : await listarMisCursos();
      const resultados = await Promise.all((Array.isArray(cursos) ? cursos : []).map(async (curso) => {
        try {
          const lista = await listarTareas(curso.id);
          return (Array.isArray(lista) ? lista : []).map((tarea) => {
            const fecha = fechaDeTarea(tarea);
            return fecha ? {
              ...tarea,
              fechaCalendario: fecha.date,
              horaCalendario: fecha.time,
              cursoNombre: nombreCurso(curso),
              docenteNombre: curso.docente || curso.nombreDocente || curso.docenteNombre || '',
            } : null;
          }).filter(Boolean);
        } catch (e) {
          return [];
        }
      }));
      setTareas(resultados.flat().sort((a, b) => `${a.fechaCalendario} ${a.horaCalendario}`.localeCompare(`${b.fechaCalendario} ${b.horaCalendario}`)));
    } catch (e) {
      setError(e?.message || 'No se pudieron cargar las tareas.');
      setTareas([]);
    } finally {
      setCargando(false);
    }
  }, [role]);

  useEffect(() => { cargar(); }, [cargar]);

  const tareasPorFecha = useMemo(() => tareas.reduce((acc, tarea) => {
    (acc[tarea.fechaCalendario] ||= []).push(tarea);
    return acc;
  }, {}), [tareas]);

  const primerDia = new Date(mes.getFullYear(), mes.getMonth(), 1);
  const inicio = (primerDia.getDay() + 6) % 7;
  const totalDias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celdas = Array.from({ length: Math.ceil((inicio + totalDias) / 7) * 7 }, (_, i) => i - inicio + 1);
  const tareasSeleccionadas = tareasPorFecha[seleccion] || [];
  const [anioSel, mesSel, diaSel] = seleccion.split('-').map(Number);

  const cambiarMes = (delta) => {
    const siguiente = new Date(mes.getFullYear(), mes.getMonth() + delta, 1);
    setMes(siguiente);
    setSeleccion(`${siguiente.getFullYear()}-${String(siguiente.getMonth() + 1).padStart(2, '0')}-01`);
  };
  const seleccionarDia = (dia) => setSeleccion(`${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`);

  return (
    <Page title="Calendario" subtitle="Consulta las fechas de entrega de las tareas.">
      <Card>
        <View style={styles.month}>
          <TouchableOpacity onPress={() => cambiarMes(-1)} accessibilityLabel="Mes anterior"><Text style={styles.arrow}>‹</Text></TouchableOpacity>
          <Text style={styles.monthName}>{MESES[mes.getMonth()].charAt(0).toUpperCase() + MESES[mes.getMonth()].slice(1)} {mes.getFullYear()}</Text>
          <TouchableOpacity onPress={() => cambiarMes(1)} accessibilityLabel="Mes siguiente"><Text style={styles.arrow}>›</Text></TouchableOpacity>
        </View>
        <View style={styles.grid}>
          {DIAS.map((dia) => <Text style={styles.day} key={dia}>{dia}</Text>)}
          {celdas.map((dia, index) => {
            const valido = dia > 0 && dia <= totalDias;
            const key = valido ? `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}` : `vacio-${index}`;
            const cantidad = valido ? (tareasPorFecha[key] || []).length : 0;
            return <TouchableOpacity key={key} disabled={!valido} onPress={() => seleccionarDia(dia)} style={[styles.cell, seleccion === key && styles.selected]}>
              <Text style={[styles.date, !valido && styles.blank, seleccion === key && styles.dateSelected]}>{valido ? dia : ''}</Text>
              {cantidad > 0 && <View style={styles.dots}>{Array.from({ length: Math.min(cantidad, 3) }, (_, i) => <View key={i} style={styles.dot} />)}</View>}
            </TouchableOpacity>;
          })}
        </View>
      </Card>
      <Card>
        <Text style={styles.section}>Tareas del {diaSel} de {MESES[mesSel - 1]} de {anioSel}</Text>
        {cargando ? <ActivityIndicator color={colors.blue} style={styles.loading} /> : error ? <Text style={styles.none}>{error}</Text> : tareasSeleccionadas.length ? tareasSeleccionadas.map((tarea, index) => (
          <View style={styles.task} key={`${tarea.id || tarea.titulo}-${index}`}>
            <View style={styles.bar} />
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>{tarea.titulo || tarea.title || 'Tarea sin título'}</Text>
              <Text style={styles.taskMeta}>{tarea.cursoNombre}{tarea.docenteNombre ? ` · ${tarea.docenteNombre}` : ''}</Text>
              <Text style={styles.taskTime}>{tarea.horaCalendario}</Text>
            </View>
          </View>
        )) : <Text style={styles.none}>No hay tareas con fecha de entrega para este día.</Text>}
        <TouchableOpacity onPress={cargar} style={styles.refresh}><Text style={styles.refreshText}>Actualizar tareas</Text></TouchableOpacity>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  monthName: { fontSize: 16, fontWeight: '700', color: colors.text },
  arrow: { fontSize: 28, color: colors.blue, paddingHorizontal: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { width: '14.2857%', textAlign: 'center', fontSize: 11, color: colors.muted, marginBottom: 10 },
  cell: { width: '14.2857%', height: 48, alignItems: 'center', paddingTop: 4, borderRadius: 8 },
  selected: { backgroundColor: '#EAF2FF' },
  date: { fontSize: 12, color: colors.text },
  dateSelected: { color: colors.blue, fontWeight: '800' },
  blank: { color: 'transparent' },
  dots: { flexDirection: 'row', gap: 3, marginTop: 4 },
  dot: { width: 5, height: 5, borderRadius: 5, backgroundColor: colors.blue },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10 },
  task: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#EEF1F5', paddingVertical: 11 },
  bar: { width: 4, borderRadius: 5, backgroundColor: colors.blue },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 13, fontWeight: '700', color: colors.text },
  taskMeta: { fontSize: 11, color: colors.muted, marginTop: 4 },
  taskTime: { fontSize: 11, color: colors.muted, marginTop: 3 },
  none: { fontSize: 13, color: colors.muted, paddingVertical: 12 },
  loading: { paddingVertical: 18 },
  refresh: { alignSelf: 'flex-end', paddingTop: 8 },
  refreshText: { color: colors.blue, fontSize: 12, fontWeight: '700' },
});
