// Only exact, reviewed destinations may receive a link from the public site.
const APPROVABLE_DESTINATIONS = Object.freeze({
  alumnado: 'https://gasi-aula-privada.netlify.app/aula/acceso',
  equipo: 'https://gasi-clinical.netlify.app/interno/acceso',
});

const QA_STUDENT = 'https://gasi-aula-qa.netlify.app/aula/acceso';

export function getPortalHandoff({ student, team, privateQa } = {}) {
  if (privateQa === true) return { alumnado: student === QA_STUDENT ? QA_STUDENT : null, equipo: null };
  return {
    alumnado: student === APPROVABLE_DESTINATIONS.alumnado ? APPROVABLE_DESTINATIONS.alumnado : null,
    equipo: team === APPROVABLE_DESTINATIONS.equipo ? APPROVABLE_DESTINATIONS.equipo : null,
  };
}
