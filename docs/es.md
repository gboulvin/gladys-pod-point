# Pod Point

Cargadores Pod Point para Gladys Assistant: vehículo conectado o cargando, carga inmediata o según la programación.

## Instalación

En Gladys, abra **Integraciones** y la tienda de integraciones externas. Busque **Pod Point** y pulse **Instalar**. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su cuenta de la aplicación Pod Point. Ajuste el intervalo de actualización (120 s por defecto, mínimo un minuto). Pulse **Probar la conexión**: la integración indica cuántos cargadores ha encontrado. El servicio funciona solo por la nube (Pod Point no tiene API local), y Pod Point es un servicio británico. El inicio de sesión en dos pasos por SMS no es compatible.

## Dispositivos

Inicie una búsqueda en la pestaña **Dispositivos** para añadir cada cargador. Un cargador tiene tres funciones: **Permitir la carga** (interruptor), **Vehículo conectado** y **Cargando** (solo lectura). Activar **Permitir la carga** levanta la programación: el vehículo puede cargar ahora. Desactivarla reactiva la programación: la carga sigue sus franjas horarias.

## Escenas y paneles

**Disparadores**: _Carga iniciada_ y _Carga detenida_, con el nombre del cargador como variable (`pod`). **Acciones**: _Cargar ahora_ y _Seguir la programación de carga_, con la salida _Carga permitida_. **Widget**: _Cargadores Pod Point_ muestra el estado de cada cargador, con botones para cargar ahora o seguir la programación.

## Límites

La API de Pod Point no está documentada: la integración sigue la del componente de Home Assistant, sin garantía. Los datos se actualizan en el intervalo elegido, no al instante.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-pod-point/issues).
