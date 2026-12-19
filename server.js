const { randomUUID } = require("node:crypto");
const express = require("express");
const swaggerUi = require("swagger-ui-express");

const app = express();
const port = Number(process.env.PORT) || 3000;
const users = new Map();

app.use(express.json());

const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "API de usuarios",
    version: "1.0.0",
    description: "API CRUD para crear, consultar, actualizar y eliminar usuarios.",
  },
  servers: [{ url: `http://localhost:${port}` }],
  tags: [{ name: "Usuarios", description: "Operaciones CRUD de usuarios" }],
  paths: {
    "/users": {
      get: {
        tags: ["Usuarios"],
        summary: "Listar usuarios",
        responses: {
          200: {
            description: "Lista de usuarios",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Usuarios"],
        summary: "Crear usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Usuario creado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequest" },
          409: { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/users/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
        },
      ],
      get: {
        tags: ["Usuarios"],
        summary: "Obtener usuario por ID",
        responses: {
          200: {
            description: "Usuario encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
              },
            },
          },
          404: { $ref: "#/components/responses/NotFound" },
        },
      },
      put: {
        tags: ["Usuarios"],
        summary: "Actualizar un usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Usuario actualizado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequest" },
          404: { $ref: "#/components/responses/NotFound" },
          409: { $ref: "#/components/responses/Conflict" },
        },
      },
      delete: {
        tags: ["Usuarios"],
        summary: "Eliminar un usuario",
        responses: {
          204: { description: "Usuario eliminado" },
          404: { $ref: "#/components/responses/NotFound" },
        },
      },
    },
  },
  components: {
    schemas: {
      UserInput: {
        type: "object",
        required: ["name", "email"],
        properties: {
          name: { type: "string", minLength: 1, example: "Ana Pérez" },
          email: {
            type: "string",
            format: "email",
            example: "ana@example.com",
          },
        },
      },
      User: {
        allOf: [
          { $ref: "#/components/schemas/UserInput" },
          {
            type: "object",
            required: ["id"],
            properties: {
              id: { type: "string", format: "uuid" },
            },
          },
        ],
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
    },
    responses: {
      BadRequest: {
        description: "Datos de usuario no válidos",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/Error" } },
        },
      },
      NotFound: {
        description: "Usuario no encontrado",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/Error" } },
        },
      },
      Conflict: {
        description: "El correo ya está registrado",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/Error" } },
        },
      },
    },
  },
};

function validateUserInput(body) {
  if (
    !body ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    typeof body.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
  ) {
    return null;
  }

  return { name: body.name.trim(), email: body.email.trim().toLowerCase() };
}

function emailIsTaken(email, excludedId) {
  return [...users.values()].some(
    (user) => user.email === email && user.id !== excludedId,
  );
}

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.get("/users", (_req, res) => {
  res.json([...users.values()]);
});

app.post("/users", (req, res) => {
  const input = validateUserInput(req.body);
  if (!input) {
    return res.status(400).json({ error: "name y un email válido son obligatorios" });
  }
  if (emailIsTaken(input.email)) {
    return res.status(409).json({ error: "El email ya está registrado" });
  }

  const user = { id: randomUUID(), ...input };
  users.set(user.id, user);
  return res.status(201).json(user);
});

app.get("/users/:id", (req, res) => {
  const user = users.get(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }
  return res.json(user);
});

app.put("/users/:id", (req, res) => {
  const existingUser = users.get(req.params.id);
  if (!existingUser) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  const input = validateUserInput(req.body);
  if (!input) {
    return res.status(400).json({ error: "name y un email válido son obligatorios" });
  }
  if (emailIsTaken(input.email, req.params.id)) {
    return res.status(409).json({ error: "El email ya está registrado" });
  }

  const user = { id: existingUser.id, ...input };
  users.set(user.id, user);
  return res.json(user);
});

app.delete("/users/:id", (req, res) => {
  if (!users.has(req.params.id)) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }
  users.delete(req.params.id);
  return res.status(204).end();
});

app.listen(port, () => {
  console.log(`API disponible en http://localhost:${port}`);
  console.log(`Swagger UI disponible en http://localhost:${port}/api-docs`);
});
