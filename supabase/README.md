# Mochi · dispositivos y avisos de suplementos

El cliente de GitHub Pages guarda los cambios en el dispositivo y funciona sin servidor. La nube solo se activa con una URL configurada y un código privado de vinculación. Esta configuración usa un proyecto de Supabase dedicado y no requiere una cuenta de ChatGPT para las usuarias.

## Activación por el administrador

1. Aplica la migración de este directorio en el proyecto de Supabase. Despliega la función `mochi` junto a `rules.mjs` con la configuración de este repositorio. La función verifica cada dispositivo y ejecuta el horario con una credencial independiente. Las tablas solo están disponibles para el servidor.
2. En el editor SQL del proyecto, configura la URL de la función sustituyendo PROJECT_REF. Usa exclusivamente tu dominio de Supabase.

```sql
update public.mochi_config set url='https://PROJECT_REF.supabase.co/functions/v1/mochi' where id=1;
```

3. Pon la misma URL pública en la constante CLOUD_URL del cliente y cambia la versión de caché en sw.js. Nunca copies claves de servicio, códigos de vinculación ni archivos de respaldo al repositorio.
4. Ejecuta `select public.mochi_first_device();` una vez por perfil nuevo desde el editor SQL. El código de un solo uso dura 24 horas. Entrégalo por un medio privado. Ejecutar la función otra vez crea un perfil distinto.
5. Vincula el primer equipo y comprueba el primer guardado. Desde ese equipo genera un código de 10 minutos para el segundo. Conserva un respaldo antes de cambiar de móvil. Si pierdes todos los equipos, puedes crear otro perfil y restaurar desde el respaldo. No guardes datos personales en los archivos de pruebas.

## Comprobaciones

Ejecuta `node tests/check.mjs` desde la raíz. Las simulaciones no prueban la entrega real de Apple. Con dos navegadores y datos ficticios, comprueba que el segundo recibe los cambios, que un código repetido falla y que no hay acceso cruzado. Revisa el trabajo mochi-supplements y las respuestas de la función en Supabase. No publiques el contenido de las cabeceras.

Instala la app desde Safari, ábrela desde su icono y autoriza las notificaciones en ese dispositivo. Los recordatorios son de suplementos activos en hora de Bogotá. Si dos coinciden se agrupan. Si la toma está registrada en la nube se omite. El teléfono sin conexión podría recibir una alerta aunque ya se haya registrado localmente. Los avisos de Calendario son independientes. Desactívalos para evitar duplicados tras verificar la primera entrega.

El servidor conserva la última revisión y la anterior. El contenido no está cifrado de extremo a extremo. La usuaria debe conocer que el administrador del proyecto tiene acceso a la base de datos.
