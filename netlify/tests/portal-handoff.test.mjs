import test from 'node:test';
import assert from 'node:assert/strict';
import { getPortalHandoff } from '../../frontend/src/lib/portalHandoff.mjs';

const student = 'https://gasi-aula-privada.netlify.app/aula/acceso';
const team = 'https://gasi-clinical.netlify.app/interno/acceso';

test('both portals default to unavailable', () => {
  assert.deepEqual(getPortalHandoff(), { alumnado: null, equipo: null });
});

test('each exact approved link can be switched on independently', () => {
  assert.deepEqual(getPortalHandoff({ student }), { alumnado: student, equipo: null });
  assert.deepEqual(getPortalHandoff({ team }), { alumnado: null, equipo: team });
  assert.deepEqual(getPortalHandoff({ student, team }), { alumnado: student, equipo: team });
});

test('mismatched sites, previews, arbitrary destinations, schemes and extra URL data are refused', () => {
  const rejected = [
    team, '//gasi-aula-privada.netlify.app/aula/acceso',
    student.replace('https:', 'http:'), student + '/otro',
    student + '?next=/interno/acceso', student + '#token',
    'https://deploy-preview-39--gasi-aula-privada.netlify.app/aula/acceso',
    'https://other.invalid/aula/acceso', true, '',
  ];
  for (const value of rejected) assert.equal(getPortalHandoff({ student: value }).alumnado, null);
  assert.equal(getPortalHandoff({ team: student }).equipo, null);
});

import { readFileSync } from 'node:fs';

const readSource = (path) => readFileSync(new URL('../../frontend/src/' + path, import.meta.url), 'utf8');

test('gateway links directly to configured portals and preserves the local unavailable route otherwise', () => {
  const gateway = readSource('pages/AccessPortal.jsx');
  assert.match(gateway, /studentPortal\s*\? <a href=\{studentPortal\} rel="noreferrer"[\s\S]*?: <Link to="\/alumnado\/acceso"/);
  assert.match(gateway, /teamPortal\s*\? <a href=\{teamPortal\} rel="noreferrer"[\s\S]*?: <Link to="\/interno\/acceso"/);
  assert.match(gateway, /if \(localStudent .*<Navigate to="\/dashboard"/);
  assert.match(gateway, /if \(localTeam .*<Navigate to="\/interno\/clinica"/);
});

test('direct old links do not show a local password form when a separate portal is configured', () => {
  assert.match(readSource('pages/StudentAccess.jsx'), /PORTAL_HANDOFF.alumnado \|\| !STUDENT_PORTAL_ENABLED\) return <PrivateAccessUnavailable/);
  assert.match(readSource('pages/InternalAccess.jsx'), /PORTAL_HANDOFF.equipo \|\| !INTERNAL_PORTAL_ENABLED\) return <PrivateAccessUnavailable/);
  assert.doesNotMatch(readSource('components/PrivateAccessUnavailable.jsx'), /<(?:form|input)\b/);
});

test('the private QA chooser exposes only the dedicated QA Aula; commercial mode never links it', () => {
  const qa = 'https://gasi-aula-qa.netlify.app/aula/acceso';
  assert.deepEqual(getPortalHandoff({ student: qa, privateQa: true }), { alumnado: qa, equipo: null });
  assert.deepEqual(getPortalHandoff({ student: qa }), { alumnado: null, equipo: null });
  assert.deepEqual(getPortalHandoff({ student, team, privateQa: true }), { alumnado: null, equipo: null });
  assert.match(readSource('pages/AccessPortal.jsx'), /if \(localTeam && !PRIVATE_QA_GATEWAY/);
});
