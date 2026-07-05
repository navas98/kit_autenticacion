# Kit de Autenticación (JWT)

Módulo base de autenticación con Express, JWT y cookies, pensado como punto de partida reutilizable para futuros proyectos que necesiten login, registro y protección de rutas de usuarios.

## Características

- Registro de usuarios con validación básica (`username`, `password`)
- Login con generación de token JWT
- Autenticación mediante cookie `httpOnly`
- Logout (limpieza de cookie)
- Ruta protegida de ejemplo
- Contraseñas hasheadas con `bcrypt`
- Persistencia simple con `db-local` (JSON en disco, ideal para pruebas/prototipos)

## Requisitos

- Node.js 18+
- [pnpm](https://pnpm.io/)

## Instalación

```bash
pnpm install
```

## Configuración

Crea un archivo `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

Variables disponibles:

| Variable     | Descripción                                  | Valor por defecto |
|--------------|-----------------------------------------------|--------------------|
| `PORT`       | Puerto donde corre el servidor                | `3000`             |
| `SALT_ROUND` | Rondas de salting para bcrypt                 | `1`                |
| `JWT_SECRET` | Secreto usado para firmar los tokens JWT      | *(requerido)*      |

## Uso

```bash
pnpm dev
```

El servidor arranca en `http://localhost:PORT`.

### Endpoints

| Método | Ruta         | Descripción                                  |
|--------|--------------|-----------------------------------------------|
| POST   | `/register`  | Crea un nuevo usuario                        |
| POST   | `/login`     | Autentica y devuelve una cookie con el token |
| POST   | `/logout`    | Elimina la cookie de sesión                  |
| GET    | `/protected` | Ejemplo de ruta protegida por JWT             |

## Tests

```bash
pnpm test
```

## Estructura del proyecto

```
├── app.js               # Definición de rutas y lógica de Express
├── index.js             # Punto de entrada, arranque del servidor
├── config.js            # Carga de variables de entorno
├── user-repository.js   # Lógica de acceso a datos de usuario
└── test/                # Tests end-to-end y unitarios
```

## Próximos pasos

Este repositorio busca servir como base para distintas aplicaciones. Ideas para extender:
- Añadir refresh tokens
- Soporte para roles/permisos
- Reemplazar `db-local` por una base de datos real (Postgres, MongoDB, etc.)
- Agregar recuperación de contraseña

## Licencia

ISC
