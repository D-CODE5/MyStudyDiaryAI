# MyStudyDiaryAI (Diario de Estudio)

> ✅ **Estado:** v1 completada (Día 1) — aplicación web estática funcional.

Web estática diseñada para registrar sesiones de estudio, visualizar tanto la racha actual como la mejor racha de días consecutivos y mantener la motivación.

Este es mi primer proyecto práctico del **Curso de Desarrollo con IA**, construido bajo un enfoque de ingeniería de software asistida por IA (en lugar de *vibe coding*).

## 🚀 Funcionalidades implementadas (v1)

- **Registro de sesiones:** Formulario en español con fecha en hora local (por defecto hoy, editable para apuntar días pasados y sin fechas futuras), tema obligatorio y minutos mayores que `0`, con validación de errores en pantalla.
- **Sistema de rachas:** Muestra al mismo tamaño la **racha actual** (`🔥`) y la **mejor racha** (`🏆`). Un día cuenta si tiene al menos una sesión, la racha actual sigue viva si hoy aún no has estudiado pero ayer sí, varias sesiones el mismo día cuentan como un único día y las fechas futuras no suman.
- **Historial:** Lista de sesiones ordenadas de la más reciente a la más antigua (y dentro del mismo día, la registrada más tarde primero).
- **Persistencia local:** Los datos se guardan en `localStorage` (`diario-estudio-sesiones`) sin necesidad de servidor ni base de datos, manteniendo compatibilidad con sesiones previas.

## 🛠️ Tecnologías utilizadas

- **HTML5, CSS3 y JavaScript puro (Vanilla):** Sin frameworks, librerías externas ni paso de compilación (*build*).
- **Diseño responsive:** Interfaz limpia adaptada tanto a móvil como a escritorio.
- **Ejecución directa (`file://`):** Sin módulos ES ni peticiones a archivos locales, pensada para funcionar abriendo `index.html` directamente en el navegador.

## 📂 Estructura del proyecto

```text
MyStudyDiaryAI/
├── .gitignore          # Exclusiones compartidas del repositorio (.env y .env.*)
├── README.md           # Documentación del proyecto
├── index.html          # Estructura de la web
├── styles.css          # Estilos y diseño responsive
└── app.js              # Lógica de rachas, historial y persistencia en localStorage
```

## 💻 Cómo usarlo

No requiere servidor ni instalación:

1. Clona este repositorio (o descarga sus archivos):
   ```bash
   git clone https://github.com/D-CODE5/MyStudyDiaryAI.git
   ```
2. Haz doble clic en `index.html` para abrirlo directamente en tu navegador.
