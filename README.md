<div align="center">

# TFEstudio

**Encuentra tu TFM. Gestiona tu camino.**

Plataforma de emparejamiento y gestión del ciclo de vida completo de Trabajos Fin de Máster y Trabajos Fin de Grado, desarrollada como Trabajo Fin de Máster para ETSIIT, Universidad de Granada.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Ollama](https://img.shields.io/badge/IA-Ollama_local-black?logo=ollama&logoColor=white)](https://ollama.com)

**TFM autor:** Anas Tahir · **Tutor:** Prof. Miguel García Silvente (DECSAI) · **Programa:** Máster en Ingeniería Informática (MII)

</div>

---

## Índice

- [¿Qué es TFEstudio?](#qué-es-tfestudio)
- [Funcionalidades por rol](#funcionalidades-por-rol)
- [Motor de emparejamiento con IA](#motor-de-emparejamiento-con-ia)
- [Arquitectura multi-titulación](#arquitectura-multi-titulación)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del monorepo](#estructura-del-monorepo)
- [Puesta en marcha](#puesta-en-marcha)
- [Tests](#tests)
- [Datos de prueba](#datos-de-prueba)
- [Seguridad](#seguridad)
- [Estado del proyecto](#estado-del-proyecto)

---

## ¿Qué es TFEstudio?

Encontrar un TFM/TFG suele ser un proceso manual, lento y poco transparente: hojas de cálculo, correos sueltos y temas que nunca llegan a los estudiantes adecuados. TFEstudio resuelve esto combinando dos piezas:

- Un sistema de **descubrimiento de temas al estilo Tinder**, con recomendaciones generadas por un modelo de lenguaje según el perfil de cada estudiante.
- Un sistema de **gestión del ciclo de vida completo** del TFM/TFG: desde que el estudiante muestra interés en un tema hasta la calificación final, pasando por la propuesta de temas propios, la programación de la defensa y las rúbricas del tribunal.

Todo en una sola plataforma, con soporte nativo para varias titulaciones a la vez.

## Funcionalidades por rol

| 🎓 Estudiante | 👨‍🏫 Tutor | 🧑‍💼 Coordinador |
|---|---|---|
| Completa su perfil (habilidades, intereses, estilo de trabajo) | Publica temas con plazas y requisitos | Supervisa el ciclo de vida completo de su titulación |
| Recibe recomendaciones de temas por IA, con interfaz de tarjetas deslizables | Revisa solicitudes de estudiantes con una explicación generada por IA de por qué encajan | Aprueba o revisa los emparejamientos tutor–estudiante |
| Muestra interés en temas publicados o propone un tema propio | Decide aceptar/rechazar solicitudes y propuestas | Programa defensas, evitando conflictos de sala y de tribunal |
| Sube documentos y sigue el progreso de su TFM/TFG | Califica el trabajo según la rúbrica de la titulación | Gestiona rúbricas, plazos de calificación y publica las notas finales |
| Recibe notificaciones en tiempo real y chatea con su tutor | Participa como miembro de tribunal en otras defensas | Genera informes y revisa el historial de la titulación |

La interfaz está totalmente **traducida (ES/EN)** y soporta **modo claro/oscuro** en toda la aplicación.

## Motor de emparejamiento con IA

1. El perfil de cada estudiante (habilidades, intereses, estilo de trabajo) se convierte en un **embedding** con `nomic-embed-text`, y `llama3.2` genera un resumen del perfil.
2. Cada tema publicado pasa por el mismo proceso.
3. La afinidad entre un estudiante y cada tema se calcula por **similitud de coseno** entre los embeddings, generando un ranking con porcentaje de coincidencia.
4. El estudiante explora sus recomendaciones con una interfaz de tarjetas deslizables (swipe).
5. Al mostrar interés en un tema, la IA genera una explicación de por qué ese estudiante encaja, que el tutor revisa antes de aceptar o rechazar la solicitud.
6. Si el tutor acepta, se crea un emparejamiento oficial (`Work`) y arranca el seguimiento del ciclo de vida completo.

El mismo motor de similitud se reutiliza para sugerir composiciones de tribunal y detectar temas potencialmente duplicados antes de publicarlos.

## Arquitectura multi-titulación

La plataforma soporta varias titulaciones desde el diseño inicial, no como algo añadido después:

- `Degree` representa una titulación (MII, GII, etc.), cada una con su propio coordinador.
- Cada estudiante pertenece a una titulación.
- Un tutor puede supervisar en varias titulaciones a la vez.
- Cada coordinador está vinculado a una sola titulación y solo ve sus propios estudiantes y temas.
- Cada tema declara a qué titulación o titulaciones está abierto, y cuántas plazas ofrece.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, Zustand, React Query |
| Backend | Node.js, Express, TypeScript, Zod |
| Base de datos | MongoDB Atlas (Mongoose) |
| IA | Ollama en local (`llama3.2` para texto, `nomic-embed-text` para embeddings) |
| Ranking de recomendaciones | Similitud de coseno calculada directamente en Node.js |
| Autenticación | JWT + bcrypt, control de acceso por rol, rate limiting en endpoints sensibles |
| Tests | Vitest (188 tests sobre la lógica de negocio del backend) |

El proyecto usa Ollama en lugar de la API de OpenAI para poder desarrollar sin coste. En vez de configurar el índice `$vectorSearch` de MongoDB Atlas, la similitud entre embeddings se calcula en el propio backend — más simple de mantener y suficiente para el volumen de temas que maneja esta plataforma.

## Estructura del monorepo

```
TFEstudio/
├── server/     API en Node.js + Express + TypeScript
│   └── src/
│       ├── controllers/   23 controladores (auth, temas, solicitudes, defensas, notas...)
│       ├── models/        Esquemas de Mongoose
│       ├── routes/        Rutas Express, protegidas por rol
│       ├── services/      Notificaciones, alertas de calificación, LLM
│       └── utils/         Similitud, cálculo de notas, conflictos de defensa...
└── client/     Frontend en React + Vite + TypeScript
    └── src/
        ├── pages/         25 páginas (una por flujo de cada rol)
        ├── components/    Componentes compartidos (notificaciones, chat...)
        ├── store/         Estado global (Zustand): auth, UI (idioma/tema)
        └── lib/           Cliente API, traducciones (i18n)
```

## Puesta en marcha

### Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

API en `http://localhost:5000`.

### Frontend

```bash
cd client
npm install
npm run dev
```

App en `http://localhost:5173`.

### IA local (Ollama)

Requiere [Ollama](https://ollama.com) instalado y corriendo:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

## Tests

```bash
cd server
npx vitest run
```

188 tests cubren la lógica de negocio crítica: cálculo y cierre de calificaciones, detección de conflictos de defensa, similitud y emparejamiento, autenticación y JWT.

## Datos de prueba

Todo lo que hay ahora mismo en la base de datos es información inventada: estudiantes, profesores y temas ficticios, nunca personas reales.

```bash
cd server
npm run seed
```

Este comando borra y reemplaza las colecciones de titulaciones, usuarios y temas. Crea 3 titulaciones, 2 coordinadores, 3 tutores, 3 estudiantes con perfiles variados y 4 temas — suficiente para probar el swipe, el emparejamiento y las recomendaciones de principio a fin. Todas las cuentas usan la contraseña `Password123`.

Cuando la plataforma esté lista para pruebas piloto con estudiantes y profesores reales de ETSIIT (con su consentimiento), estos datos de prueba se eliminarán.

## Seguridad

- No subas tu archivo `.env` al repositorio — está en el `.gitignore` por defecto. Solo `.env.example`, con valores de ejemplo, debe estar en el repositorio.
- No existe registro público de cuentas: las cuentas las crea la administración y se activan con un código de un solo uso.
- Los endpoints de login y activación tienen rate limiting para frenar intentos automatizados.
- Los nombres de archivo subidos se sanean antes de guardarse, para evitar escritura fuera de la carpeta de subidas.

## Estado del proyecto

- ✅ **Fase 1** — Fundamentos (auth, perfiles, titulaciones)
- ✅ **Fase 2** — Motor de emparejamiento con IA
- ✅ **Fase 3** — Gestión del ciclo de vida completo (propuestas, defensas, calificaciones)
- 🟡 **Fase 4** — Pulido y despliegue: interfaz traducida (ES/EN) y con modo oscuro ✅, auditoría de seguridad y corrección de bugs de lógica de negocio ✅, despliegue en producción pendiente
