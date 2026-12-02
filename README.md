# CRUD de tareas · Edgar Salazar

Práctica independiente de CRUD con una API propia, a nombre de Edgar Salazar.

**React + Vite → API REST propia en Java/Spring Boot → H2.** No usa un servicio de datos externo ni `useForm`.

## Ejecutar

Necesitas un **JDK 17 o superior**, Maven 3.9+, Node.js **22.12 o superior** y npm. Clona el repositorio y entra en su carpeta:

```bash
git clone https://github.com/edgarsalazarl07/Proyecto-final-.git
cd Proyecto-final-
```

Desde la raíz del proyecto, usa **dos terminales**:

| Backend | Frontend |
|---|---|
| `cd api` | `cd frontend` |
| `mvn spring-boot:run` | `npm ci` |
| Escucha en `127.0.0.1:8080` | `npm run dev` |

Abre **http://localhost:5173**. Vite reenvía las llamadas de `/api` al servidor Java. El CRUD es local: GitHub Pages no ejecuta el backend Java.

## CRUD

| Qué hace | Método | Ruta | Resultado |
|---|---|---|---|
| Crear tarea | POST | `/api/tareas` | 201 |
| Listar tareas | GET | `/api/tareas` | 200 |
| Consultar una tarea | GET | `/api/tareas/{id}` | 200 |
| Actualizar tarea | PUT | `/api/tareas/{id}` | 200 |
| Eliminar tarea | DELETE | `/api/tareas/{id}` | 204 |

Java valida el título, la descripción, el estado y una prioridad del 1 al 5 (5 es la más alta). Devuelve 400 para datos inválidos y 404 si no existe el ID. Las tareas persisten en `api/data/` al reiniciar el servidor.

```bash
curl -i http://127.0.0.1:8080/api/tareas \
  -H 'Content-Type: application/json' \
  -d '{"titulo":"Entregar reporte","detalle":"Revisar el PDF","prioridad":3,"estado":"PENDIENTE","notas":""}'
```

## Cómo explicarlo en clase

1. En `frontend/src/main.jsx`, `useState` guarda lo que escribe el usuario, la lista de tareas y el estado de edición. `useEffect` pide la lista cuando carga la aplicación.
2. En `frontend/src/api.js`, `fetch` manda el método HTTP y el JSON correspondiente. React consume la API; no es la API.
3. `TareaController.java` recibe las solicitudes, valida los datos y usa SQL parametrizado para guardar o recuperar las tareas de H2.
4. Prueba: crea una tarea, usa **Ver**, edítala a prioridad 5 y estado **En progreso**, recarga para comprobar que sigue guardada y elimínala. En **DevTools → Network** verás GET, POST, PUT y DELETE.

Para verificar por separado: `mvn test` en `api` y `npm run build` en `frontend`. Esta práctica no tiene autenticación; no expongas la API a Internet con datos reales.
