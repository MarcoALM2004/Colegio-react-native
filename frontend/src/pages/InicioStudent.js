import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { listarMisCursos } from '../service/cursosService';
import { listarTareas } from '../service/contenidoCursoService';
import { obtenerNotificaciones } from '../service/notificacionService';

export default function InicioStudent({ usuario = {} }) {
  const navigation = useNavigation();
  const [cursos, setCursos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [actividades, setActividades] = useState([]);
  const [cargandoActividades, setCargandoActividades] = useState(true);
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargandoNotificaciones, setCargandoNotificaciones] = useState(true);
  const usuarioId = Number(usuario?.id);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      const cargar = async () => {
        try {
          const datos = await listarMisCursos();
          const cursosAlumno = Array.isArray(datos) ? datos : [];
          if (activo) setCursos(cursosAlumno);

          const resultados = await Promise.allSettled(
            cursosAlumno.map(async (curso) => {
              const tareasCurso = await listarTareas(curso.id);
              return (Array.isArray(tareasCurso) ? tareasCurso : []).map((tarea) => ({
                ...tarea,
                cursoNombre: curso.nombre,
              }));
            })
          );

          const tareas = resultados
            .filter((resultado) => resultado.status === 'fulfilled')
            .flatMap((resultado) => resultado.value)
            .sort((a, b) => {
              const fechaA = a.fechaEntrega ? new Date(a.fechaEntrega).getTime() : Infinity;
              const fechaB = b.fechaEntrega ? new Date(b.fechaEntrega).getTime() : Infinity;
              return fechaA - fechaB;
            });

          if (activo) setActividades(tareas);
        } catch (error) {
          console.warn('No se pudieron cargar los cursos y actividades:', error.message);
          if (activo) {
            setCursos([]);
            setActividades([]);
          }
        } finally {
          if (activo) {
            setCargandoCursos(false);
            setCargandoActividades(false);
          }
        }
      };
      setCargandoCursos(true);
      setCargandoActividades(true);
      cargar();
      return () => { activo = false; };
    }, [])
  );


  useFocusEffect(
    useCallback(() => {
      let activo = true;
      const cargarNotificaciones = async () => {
        if (!usuarioId) {
          setNotificaciones([]);
          setCargandoNotificaciones(false);
          return;
        }
        try {
          setCargandoNotificaciones(true);
          const datos = await obtenerNotificaciones(usuarioId);
          if (activo) setNotificaciones(Array.isArray(datos) ? datos.slice(0, 3) : []);
        } catch (error) {
          console.warn('No se pudieron cargar las notificaciones:', error.message);
          if (activo) setNotificaciones([]);
        } finally {
          if (activo) setCargandoNotificaciones(false);
        }
      };
      cargarNotificaciones();
      return () => { activo = false; };
    }, [usuarioId])
  );

  const abrirNotificaciones = () => navigation.navigate('Notificaciones', { usuario });

  const estiloNotificacion = (tipo) => {
    const estilos = {
      MENSAJE: { icon: 'chatbubble-ellipses', color: '#2863EB' },
      TAREA: { icon: 'document-text', color: '#8067E8' },
      RECORDATORIO: { icon: 'notifications', color: '#F59E38' },
      ANUNCIO: { icon: 'megaphone', color: '#16A879' },
    };
    return estilos[String(tipo || '').toUpperCase()] || estilos.ANUNCIO;
  };

  const cantidadCursos = cursos.length;
  const cantidadProfesores = new Set(
    cursos.map((curso) => curso.docenteId).filter((id) => id != null)
  ).size;
  const horasAcumuladas = cantidadCursos * 3;

  const { width } = useWindowDimensions();

  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1000;

  const nombres =
    usuario.nombres ||
    usuario.nombre ||
    usuario.firstName ||
    '';

  const nombreMostrar =
    (typeof nombres === 'string' ? nombres.trim() : '') ||
    usuario.codigo ||
    usuario.userId ||
    'Estudiante';

  let titleSize;

  if (isMobile) {
    titleSize = 24;
  } else {
    titleSize = 28;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          padding: isMobile
            ? 14
            : isTablet
            ? 20
            : 28,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ENCABEZADO */}

      <Text style={styles.date}>
        08 de septiembre, 2026
      </Text>

      <Text
        style={[
          styles.title,
          {
            fontSize: titleSize,
          },
        ]}
      >
        Buenos días, {nombreMostrar}
      </Text>

      <Text style={styles.subtitle}>
        Continúa tu aprendizaje donde lo dejaste.
      </Text>

      {/* TARJETAS SUPERIORES */}

      <View
        style={[
          styles.statsContainer,
          {
            flexDirection: isMobile
              ? 'column'
              : 'row',

            gap: isMobile
              ? 10
              : 16,
          },
        ]}
      >
        {/* CURSOS DE HOY */}

        <View
          style={[
            styles.statCard,
            {
              width: isMobile
                ? '100%'
                : undefined,

              flex: isMobile
                ? undefined
                : 1,
            },
          ]}
        >
          <View
            style={[
              styles.iconBox,
              styles.blueIcon,
            ]}
          >
            <Ionicons
              name="book-outline"
              size={22}
              color="#4A8AF4"
            />
          </View>

          <View style={styles.statInfo}>
            <Text style={styles.statLabel}>
              Cursos matriculados
            </Text>

            <Text style={styles.statValue}>
              {cargandoCursos ? '...' : cantidadCursos}
            </Text>
          </View>
        </View>

        {/* HORAS POR DÍA */}

        <View
          style={[
            styles.statCard,
            {
              width: isMobile
                ? '100%'
                : undefined,

              flex: isMobile
                ? undefined
                : 1,
            },
          ]}
        >
          <View
            style={[
              styles.iconBox,
              styles.orangeIcon,
            ]}
          >
            <Ionicons
              name="time-outline"
              size={22}
              color="#F2A93B"
            />
          </View>

          <View style={styles.statInfo}>
            <Text style={styles.statLabel}>
              Horas acumuladas
            </Text>

            <Text style={styles.statValue}>
              {cargandoCursos ? '...' : `${horasAcumuladas} h`}
            </Text>
          </View>
        </View>

        {/* PROFESORES */}

        <View
          style={[
            styles.statCard,
            {
              width: isMobile
                ? '100%'
                : undefined,

              flex: isMobile
                ? undefined
                : 1,
            },
          ]}
        >
          <View
            style={[
              styles.iconBox,
              styles.purpleIcon,
            ]}
          >
            <Ionicons
              name="school-outline"
              size={22}
              color="#8067E8"
            />
          </View>

          <View style={styles.statInfo}>
            <Text style={styles.statLabel}>
              Profesores
            </Text>

            <Text style={styles.statValue}>
              {cargandoCursos ? '...' : cantidadProfesores}
            </Text>
          </View>
        </View>
      </View>

      {/* NOTIFICACIONES: reemplaza el cuadro de Cursos de hoy */}
      <View style={styles.mainCard}>
        <View
          style={[
            styles.cardHeader,
            { flexDirection: isMobile ? 'column' : 'row' },
          ]}
        >
          <View style={[styles.cardHeaderInfo, { flex: isMobile ? undefined : 1 }]}>
            <Text style={styles.sectionTitle}>Notificaciones</Text>
            <Text style={styles.sectionSubtitle}>
              Revisa tus mensajes y avisos importantes.
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.viewAllButton,
              { alignSelf: isMobile ? 'flex-end' : 'auto', marginTop: isMobile ? 8 : 0 },
            ]}
            onPress={abrirNotificaciones}
          >
            <Text style={styles.viewAll}>Ver todas</Text>
          </TouchableOpacity>
        </View>

        {cargandoNotificaciones ? (
          <Text style={styles.emptyActivities}>Cargando notificaciones...</Text>
        ) : notificaciones.length > 0 ? (
          notificaciones.map((item, index) => {
            const estilo = estiloNotificacion(item.tipo);
            return (
              <TouchableOpacity
                key={item.id ?? `${item.tipo}-${index}`}
                style={styles.activityItem}
                activeOpacity={0.75}
                onPress={abrirNotificaciones}
              >
                <View style={[styles.activityIcon, { backgroundColor: `${estilo.color}20` }]}>
                  <Ionicons name={estilo.icon} size={19} color={estilo.color} />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle} numberOfLines={1}>
                    {item.titulo || 'Notificación'}
                  </Text>
                  <Text style={styles.activityDescription} numberOfLines={2}>
                    {item.contenido || 'Tienes un nuevo aviso.'}
                  </Text>
                </View>
                {!item.leida && <View style={styles.notificationDot} />}
                <Ionicons name="chevron-forward" size={18} color="#91A0B6" />
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.activityItem}>
            <View style={[styles.activityIcon, styles.blueActivity]}>
              <Ionicons name="notifications-outline" size={19} color="#4A8AF4" />
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityTitle}>Sin notificaciones</Text>
              <Text style={styles.activityDescription}>
                Aquí aparecerán tus nuevos avisos.
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* ACTIVIDADES Y ANUNCIOS */}

      <View style={styles.mainCard}>
        <View
          style={[
            styles.cardHeader,
            {
              flexDirection: isMobile
                ? 'column'
                : 'row',
            },
          ]}
        >
          <View
            style={[
              styles.cardHeaderInfo,
              {
                flex: isMobile
                  ? undefined
                  : 1,
              },
            ]}
          >
            <Text style={styles.sectionTitle}>
              Actividades y anuncios
            </Text>

            <Text style={styles.sectionSubtitle}>
              Revisa las novedades de tus cursos.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.viewAllButton,
              {
                alignSelf: isMobile
                  ? 'flex-end'
                  : 'auto',

                marginTop: isMobile
                  ? 8
                  : 0,
              },
            ]}
            onPress={() =>
              navigation.navigate('TareasStudent')
            }
          >
            <Text style={styles.viewAll}>
              Ver todo
            </Text>
          </TouchableOpacity>
        </View>

        {cargandoActividades ? (
          <Text style={styles.emptyActivities}>Cargando actividades...</Text>
        ) : actividades.length > 0 ? (
          actividades.slice(0, 3).map((tarea, index) => {
            const fecha = tarea.fechaEntrega ? new Date(tarea.fechaEntrega) : null;
            const vencida = fecha && fecha.getTime() < Date.now() && !tarea.entregada;
            const estado = tarea.entregada ? 'Entregada' : vencida ? 'Vencida' : 'Pendiente';
            const fechaTexto = fecha && !Number.isNaN(fecha.getTime())
              ? fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
              : 'Sin fecha';

            return (
              <View key={tarea.id ?? `${tarea.cursoId}-${index}`} style={styles.activityItem}>
                <View style={[styles.activityIcon, tarea.entregada ? styles.blueActivity : vencida ? styles.redActivity : styles.orangeActivity]}>
                  <Ionicons
                    name={tarea.entregada ? 'checkmark-circle-outline' : 'document-text-outline'}
                    size={19}
                    color={tarea.entregada ? '#4A8AF4' : vencida ? '#F16A76' : '#F2A93B'}
                  />
                </View>

                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle} numberOfLines={1}>
                    {tarea.titulo || 'Tarea sin título'}
                  </Text>
                  <Text style={styles.activityDescription} numberOfLines={1}>
                    {tarea.cursoNombre || 'Curso'} · Entrega: {fechaTexto}
                  </Text>
                </View>

                <Text style={styles.deadline}>{estado}</Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyActivities}>
            Todavía no hay tareas publicadas por tus profesores.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  /* CONTENEDOR */

  container: {
    flex: 1,
    backgroundColor: '#F5F7F8',
  },

  content: {
    paddingBottom: 40,
  },

  /* ENCABEZADO */

  date: {
    fontSize: 12,
    color: '#91A0B6',
    marginBottom: 5,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#263244',
  },

  subtitle: {
    marginTop: 8,
    fontSize: 13,
    color: '#91A0B6',
  },

  /* ESTADÍSTICAS */

  statsContainer: {
    marginTop: 28,
    marginBottom: 20,
  },

  statCard: {
    minHeight: 82,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: '#E8ECF3',
  },

  statInfo: {
    flex: 1,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  blueIcon: {
    backgroundColor: '#EAF2FF',
  },

  orangeIcon: {
    backgroundColor: '#FFF4DD',
  },

  purpleIcon: {
    backgroundColor: '#F0EBFF',
  },

  statLabel: {
    fontSize: 12,
    color: '#91A0B6',
  },

  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#263244',
    marginTop: 2,
  },

  /* TARJETAS PRINCIPALES */

  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8ECF3',
    padding: 22,
    marginBottom: 20,
  },

  cardHeader: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },

  cardHeaderInfo: {
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#293548',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#91A0B6',
    marginTop: 5,
  },

  viewAllButton: {
    paddingVertical: 2,
  },

  viewAll: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '600',
  },

  /* CURSOS */

  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF1F5',
  },

  courseIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  blueCourse: {
    backgroundColor: '#20a87630',
  },

  purpleCourse: {
    backgroundColor: '#F0EBFF',
  },

  greenCourse: {
    backgroundColor: '#FFE1E1',
  },

  courseInfo: {
    flex: 1,
    minWidth: 0,
  },

  courseName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#293548',
  },

  courseDetails: {
    fontSize: 11,
    color: '#91A0B6',
    marginTop: 4,
  },

  courseTime: {
    fontSize: 11,
    color: '#718096',
    marginLeft: 8,
  },

  /* ACTIVIDADES */

  notificationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#2863EB',
    marginRight: 8,
  },

  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF1F5',
  },

  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  redActivity: {
    backgroundColor: '#FFE9EC',
  },

  blueActivity: {
    backgroundColor: '#EAF2FF',
  },

  orangeActivity: {
    backgroundColor: '#FFF4DD',
  },

  activityInfo: {
    flex: 1,
    minWidth: 0,
  },

  activityTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#293548',
  },

  activityDescription: {
    fontSize: 11,
    color: '#91A0B6',
    marginTop: 4,
  },

  emptyActivities: {
    paddingVertical: 16,
    fontSize: 12,
    color: '#91A0B6',
    textAlign: 'center',
  },

  deadline: {
    fontSize: 11,
    color: '#718096',
    marginLeft: 8,
  },
});