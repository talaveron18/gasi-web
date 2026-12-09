# Salida desde la web comercial a las plataformas privadas

La web comercial no se convierte en proveedor de autenticación. Los enlaces
solo aparecen si cada destino exacto está configurado en el build comercial.
No se adjuntan emails, cookies, secretos, identificadores ni parámetros a los
enlaces. Sin configuración se conserva la pantalla de acceso no disponible.

| Variable pública de build | Único valor aceptado |
|---|---|
| `REACT_APP_GASI_STUDENT_PORTAL_URL` | `https://gasi-aula-privada.netlify.app/aula/acceso` |
| `REACT_APP_GASI_TEAM_PORTAL_URL` | `https://gasi-clinical.netlify.app/interno/acceso` |

**No activar ninguna todavía.** No habilitar los indicadores de acceso local
(`REACT_APP_STUDENT_PORTAL_ENABLED` y `REACT_APP_INTERNAL_PORTAL_ENABLED`) en
la web comercial. Los cambios de dominio requieren modificar y volver a
revisar la lista de destinos, no pasar parámetros de redirección.

- **Aula**: el despliegue dedicado actual está protegido por el SSO del equipo
  de Netlify. Mantener esa protección. Verificar de forma autorizada con
  identidades sintéticas el acceso por rol, recuperación, revocación de sesión,
  aislamiento por curso y restauración real de una copia aislada. Antes de
  habilitar el enlace para alumnos, validar también que una cuenta de alumno
  sin acceso administrativo a Netlify llega al flujo permitido por GASI.
- **Equipo**: el despliegue clínico de referencia solo sirve funciones públicas.
  Antes de habilitar el enlace, verificar backend dedicado, acceso y recuperación,
  permisos y aislamiento por empresa/centro, auditoría, retención y restauración;
  sin pacientes reales en las pruebas. Un HTML que carga no acredita el backend.
- **Publicación**: aprobar cada destino por separado después de validar el flujo
  desde `/acceso` y el enlace directo, sin cambiar configuración, cuentas ni
  protección de una plataforma para hacer pasar una prueba. Para retirar un
  enlace, quitar su variable del build comercial y publicar una versión aprobada.

Prueba de configuración (sin red):
`node --test netlify/tests/portal-handoff.test.mjs netlify/tests/public-access-gateway-source.test.mjs`.

La rama bajo `work/web-infra-v1-*` activa el CI existente de GitHub; mantener
`[skip netlify]` en el commit y no abrir PR hasta autorizar una revisión desplegada.
