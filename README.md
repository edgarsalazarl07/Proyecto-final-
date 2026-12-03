# Gestor de tareas

**Edgar Salazar · Proyecto final**

Aplicación para organizar pendientes. Cada tarea tiene un título, una descripción, una prioridad y un estado: pendiente, en progreso o completada. Desde la misma pantalla se pueden crear, consultar, editar y eliminar tareas.

La interfaz está hecha con React y Vite. Las tareas se guardan en H2 mediante una API REST en Java con Spring Boot, por lo que siguen disponibles al cerrar y volver a abrir la aplicación.

## Cómo ejecutarlo

Requisitos: JDK 17 o superior, Maven 3.9+, Node.js 22.12+ y npm.

```bash
git clone https://github.com/edgarsalazarl07/Proyecto-final-.git
cd Proyecto-final-
```

Desde la raíz del repositorio, abre dos terminales:

**Terminal 1 · API**

```bash
cd api
mvn spring-boot:run
```

**Terminal 2 · React**

```bash
cd frontend
npm ci
npm run dev
```

Abre [localhost:5173](http://localhost:5173). Vite envía las solicitudes de `/api` al servidor Java, que escucha en el puerto `8080`. La base de datos se crea en `api/data/`.

## Cómo funciona

En `frontend/src/main.jsx`, `useState` guarda los valores del formulario, la lista y la tarea en edición. `useEffect` consulta la lista al abrir la pantalla. Las llamadas `fetch` están en `frontend/src/api.js`.

En la API, `TareaController.java` recibe las solicitudes, valida los datos y ejecuta las consultas a H2. La prioridad va de 1 a 5, donde 5 es la más alta.

| Acción | Método y ruta | Respuesta |
| --- | --- | --- |
| Crear | `POST /api/tareas` | `201` |
| Listar | `GET /api/tareas` | `200` |
| Consultar | `GET /api/tareas/{id}` | `200` |
| Editar | `PUT /api/tareas/{id}` | `200` |
| Eliminar | `DELETE /api/tareas/{id}` | `204` |

Los datos inválidos devuelven `400`. Si la tarea no existe, la API devuelve `404`.

## Prueba rápida

Crea la tarea «Entregar reporte», ábrela con **Ver** y cambia su estado a **En progreso**. Recarga la página para comprobar que el cambio se guardó. Después, elimina la tarea y verifica que ya no aparezca en la lista.

Para correr las pruebas de Java, usa `mvn test` en `api`. Para compilar la interfaz, usa `npm run build` en `frontend`.

El proyecto está configurado para ejecutarse en local. La API no tiene autenticación.
