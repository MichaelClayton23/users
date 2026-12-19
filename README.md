# API CRUD de usuarios

API REST de Node.js y Express para gestionar usuarios. La documentación interactiva
de Swagger UI está disponible en `/api-docs`.

## Requisitos

- Node.js 22 o superior
- npm

## Ejecutar

```powershell
npm.cmd install
npm.cmd start
```

En PowerShell usa `npm.cmd` para evitar el bloqueo de `npm.ps1` por la política
de ejecución de scripts. En `cmd.exe` puedes usar `npm` normalmente.

## URLs

- **API:** [http://localhost:3000](http://localhost:3000)
- **Swagger UI:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

Se puede cambiar el puerto con la variable de entorno `PORT`; en ese caso,
sustituye `3000` en las URLs por el puerto configurado.

## Endpoints

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/users` | Listar usuarios |
| `POST` | `/users` | Crear usuario |
| `GET` | `/users/:id` | Consultar usuario |
| `PUT` | `/users/:id` | Actualizar usuario |
| `DELETE` | `/users/:id` | Eliminar usuario |

Para crear o actualizar un usuario, envía `name` y `email` como JSON:

```json
{
  "name": "Ana Pérez",
  "email": "ana@example.com"
}
```

Los datos se guardan en memoria y se reinician al detener el servidor.
