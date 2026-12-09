# Aula Virtual GASI: pruebas privadas con datos ficticios

Esta rama se destina exclusivamente a **gasi-aula-qa**, un sitio Netlify
independiente con acceso de equipo/SSO en todos los despliegues. La ID del
sitio está fijada en la comprobación de build y en la API. No reemplaza
`deploy/gasi-aula-privada`, no toca el dominio público ni autoriza invitaciones
reales. Los registros de build deben ser privados antes de desplegar.

- En el nuevo sitio, vincular **esta rama** con directorio de paquete
  `aula-site`, sin cambiar el proyecto actual de Aula.
- La función solo trabaja con `GASI_AULA_DB_URL` de la base **gasi_aula_sandbox**
  y `GASI_AULA_QA_DB_HOST` fijo, con TLS; no acepta otra base.
- Verificar bloqueo de visitantes anónimos. Con sesión de equipo, comprobar
  `/api/aula/health`, entrar por `/aula/acceso` con cuenta sintética, confirmar
  que el alumno matriculado ve su curso y que otro no accede; comprobar
  separación de administración y tutor, cambio de contraseña y cierre de sesión.
- QA no envía correos. La solicitud de recuperación por email queda inhabilitada
  a propósito; probar confirmación con un ticket sintético de un solo uso.
  El correo real queda pendiente de verificación separada con credenciales
  protegidas y un destinatario autorizado.
- No incorporar alumnos o cursos reales aquí. No habilitar el enlace público
  del Aula hasta validar operativa, custodia y entrada de un alumno no Netlify.

Sin dominio, claves de correo, usuarios reales, anuncios ni despliegue anterior
modificados.
