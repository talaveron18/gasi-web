# Preparación de QA privado del portal de Equipo GASI

Rama de pruebas; no cambiar la web pública ni el sitio clínico publicado.
Este paquete monta **el frontend y funciones clínicas existentes**, no una
maqueta. Solo admite el proyecto Netlify `gasi-clinical-qa`, una base exclusiva
sin datos de producción y visitantes que ya pasaron el inicio de sesión de
equipo de Netlify. Dentro del portal sigue siendo obligatorio el segundo
inicio de sesión con cuenta y permisos de GASI.

1. Antes de vincular la rama, crear el proyecto separado y configurar
   **Privado, todos los despliegues**. Verificar que una visita anónima queda
   bloqueada; no invitar usuarios externos ni degradar medidas de protección.
   En ese proyecto seleccionar la rama de QA y **Package directory**
   `clinical-sandbox` con base de repositorio vacía/raíz. Confirmar que el
   comando mostrado empieza por `node scripts/require-clinical-sandbox-site.mjs`.
2. Crear una base PostgreSQL nueva y aislada denominada
   `gasi_clinical_sandbox`, con TLS y las 14 migraciones de `netlify/clinical-sandbox-migrations/`.
   No apuntar a Neon/Netlify DB de ningún producto en uso ni restaurar datos
   reales. El primer provisionado, cuenta(s) sintéticas y revisión permanecen
   fuera de CI con credenciales de producción y deben validarse antes de
   exponer un entorno de pruebas.
3. En el proyecto aislado, definir `GASI_CLINICAL_SANDBOX_ENABLED=true`
   y `GASI_CLINICAL_SANDBOX_SITE_ID` (ID del proyecto). Para la función,
   configurar `GASI_CLINICAL_SANDBOX_DB_URL` de su base exclusiva, `GASI_CLINICAL_SANDBOX_DB_HOST` con el hostname exacto de ese endpoint, y secretos propios
   de sesión y recovery, nunca las claves de ningún producto en uso.
   Las variables privadas no se prefijan `REACT_APP_`.
4. En el despliegue comprobar que solo está publicada la función
   `staged-clinical` y que no hay activos públicos con datos. Con sesión
   de hosting: abrir `/acceso` → **Equipo GASI** → inicio de sesión con
   usuario sintético; no registrar a nadie real. Probar dos tenants,
   permisos por rol, fichaje y recuperación con datos de prueba, y
   confirmar que el área de administración no puede leer narrativa clínica
   sin el permiso previsto. Fuera de sesión, comprobar 401 en la API;
   una respuesta HTML 200 no es una prueba de autenticación ni de salud.
5. Para datos reales: quedan fuera de QA las decisiones de custodia,
   tratamiento, backup/restore verificado, auditoría y acceso de personal
   sin rol de Netlify. Un QA verde no autoriza publicar el portal clínico.

La configuración comercial del directorio raíz, el Aula y MediQuote
no se activan con esta rama.

En el `/acceso` de QA aparecen los dos recorridos. **Equipo GASI** usa la API
del mismo sitio; **Aula** apunta solo al nuevo `gasi-aula-qa`, también privado.
Verificar y desplegar ambos QA antes de pasar este enlace de pruebas.
