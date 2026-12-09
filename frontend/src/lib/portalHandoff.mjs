// Only exact, reviewed destinations may receive a link from the public site.
const APPROVABLE_DESTINATIONS = Object.freeze({
  alumnado: 'https://gasi-aula-privada.netlify.app/aula/acceso',
  equipo: 'https://gasi-clinical.netlify.app/interno/acceso',
});

export function getPortalHandoff({ student, team } = {}) {
  return {
    alumnado: student === APPROVABLE_DESTINATIONS.alumnado ? APPROVABLE_DESTINATIONS.alumnado : null,
    equipo: team === APPROVABLE_DESTINATIONS.equipo ? APPROVABLE_DESTINATIONS.equipo : null,
  };
}
