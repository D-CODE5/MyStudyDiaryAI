# MyStudyDiaryAI (Diario de Estudio)

> 🚧 **Estado:** En desarrollo — estructura inicial del repositorio.

Web estática diseñada para registrar sesiones de estudio, visualizar la racha de días consecutivos y mantener la motivación.

Este es mi primer proyecto práctico del **Curso de Desarrollo con IA**, construido bajo un enfoque de ingeniería de software asistida por IA (en lugar de *vibe coding*).

## 🚀 Características planificadas (v1)

- **Registro de sesiones:** Formulario con fecha (en hora local, editable para días pasados), tema y minutos dedicados.
- **Sistema de rachas:** Muestra la racha actual de días consecutivos (la racha sigue viva si hoy aún no se ha estudiado pero ayer sí).
- **Historial:** Lista de sesiones ordenadas de la más reciente a la más antigua.
- **Persistencia local:** Los datos se guardan en `localStorage` (`diario-estudio-sesiones`) sin necesidad de servidor ni base de datos.

## 🛠️ Stack Tecnológico

- **HTML5, CSS3 y JavaScript puro (Vanilla):** Sin frameworks, librerías ni paso de compilación (*build*).
- **Ejecución directa:** Pensado para funcionar abriendo `index.html` con doble clic en cualquier navegador.
- **Testing:** Pruebas de lógica pura con `node --test` (sin dependencias externas).

## 🧠 Metodología y Flujo con IA

El desarrollo del proyecto sigue las capas vistas en el curso, adaptando el flujo a la **CLI de Antigravity**:

- **Harness Engineering:** Control de contexto y guardarraíles mediante `AGENTS.md` y memoria entre sesiones con `MEMORY.md`.
- **Herramientas y Agentes:** Orquestación desde **Antigravity CLI**, aprovechando *skills* reutilizables, comandos personalizados e integraciones **MCP** (como verificación visual con navegador / DevTools).
- **Spec-Driven Development (SDD):** Flujo de trabajo guiado por especificaciones (`docs/constitution.md` y carpeta `specs/` con requisitos en notación EARS).
- **Flujo Multiagente:** Separación de roles entre coordinador, planificador, implementador y revisor.

## 📂 Estructura objetivo del proyecto

```text
MyStudyDiaryAI/
├── .agents/            # Skills reutilizables (ej. local-dates, sdd)
├── AGENTS.md           # Instrucciones y límites para los agentes de IA
├── MEMORY.md           # Memoria del estado y decisiones del proyecto
├── docs/               # Constitución del proyecto (constitution.md)
├── specs/              # Especificaciones, planes y tareas (SDD)
├── tests/              # Tests unitarios (node --test)
├── index.html          # Estructura de la web
├── styles.css          # Estilos responsive
└── app.js              # Lógica y persistencia en localStorage
```

*(Nota: la carpeta o archivo de configuración propio de la CLI de Antigravity para comandos, agentes o servidores MCP se añadirá aquí cuando esté configurado en local).*

## 💻 Cómo ejecutarlo (cuando la v1 esté subida)

1. Clona este repositorio:
   ```bash
   git clone [https://github.com/D-CODE5/MyStudyDiaryAI.git](https://github.com/D-CODE5/MyStudyDiaryAI.git)
   ```
2. Abre el archivo `index.html` directamente en tu navegador.
