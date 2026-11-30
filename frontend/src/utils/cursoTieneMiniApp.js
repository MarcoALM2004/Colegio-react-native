const ICONOS_EDUCACION_FISICA = new Set([
  'barbell-outline',
  'football-outline',
  'basketball-outline',
  'fitness-outline',
  'tennisball-outline',
  'bicycle-outline',
  'walk-outline',
  'trophy-outline',
  'stopwatch-outline',
  'nutrition-outline',
  'medal-outline',
]);

const normalizar = (valor = '') =>
  String(valor)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function cursoTieneMiniApp(curso) {
  const icono = normalizar(curso?.icono);
  const nombre = normalizar(curso?.nombre);

  // El icono seleccionado es el criterio principal. El nombre queda como
  // compatibilidad para cursos antiguos que aún no tengan icono registrado.
  return ICONOS_EDUCACION_FISICA.has(icono) ||
    /(educacion fisica|deporte|deportes|gimnasia|entrenamiento|futbol|basquet)/.test(nombre);
}
