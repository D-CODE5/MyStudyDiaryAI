# MyStudyDiaryAI (Diario de Estudio)

> ✅ **Estado:** Día 2 completado — aplicación web estática funcional con mapa de constancia y pruebas unitarias.

Web estática diseñada para registrar sesiones de estudio, visualizar la racha actual, la mejor racha, los resúmenes de semana y mes, y un mapa de calor de las últimas 12 semanas para mantener la motivación.

Este es mi primer proyecto práctico del **Curso de Desarrollo con IA**, construido bajo un enfoque de ingeniería de software asistida por IA (en lugar de *vibe coding*).

## 🚀 Funcionalidades implementadas

- **Registro de sesiones:** Formulario en español con fecha en hora local en formato español **`DD/MM/AAAA`** (por defecto hoy, editable manualmente o con botón de calendario para días pasados y sin fechas futuras), tema obligatorio y minutos mayores que `0`, con validación de errores en pantalla.
- **Sistema de rachas:** Muestra al mismo tamaño la **racha actual** (`🔥`) y la **mejor racha** (`🏆`). Un día cuenta si tiene al menos una sesión, la racha actual sigue viva si hoy aún no has estudiado pero ayer sí, varias sesiones el mismo día cuentan como un único día y las fechas futuras no suman.
- **Resúmenes de semana y mes:** Indicadores en hora local del **total de minutos estudiados esta semana** (`⏱️`, de lunes a domingo) y los **días estudiados este mes** (`📅`), excluyendo fechas futuras.
- **Mapa de calor (últimas 12 semanas):** Cuadrícula de `12 × 7` (`84` días, lunes a domingo) con 5 niveles fijos de intensidad según los minutos diarios (`0`, `<30`, `30–59`, `60–119`, `120+ min`), días futuros diferenciados con borde discontinuo, día actual destacado, leyenda en español y detalle accesible al señalar, enfocar o tocar cada casilla.
- **Historial:** Lista de sesiones ordenadas de la más reciente a la más antigua (y dentro del mismo día, la registrada más tarde primero).
- **Persistencia local:** Los datos se guardan en `localStorage` (`diario-estudio-sesiones`) sin necesidad de servidor ni base de datos, manteniendo compatibilidad con sesiones previas.

## 🛠️ Tecnologías utilizadas

- **HTML5, CSS3 y JavaScript puro (Vanilla):** Sin frameworks, librerías externas ni paso de compilación (*build*).
- **Diseño responsive:** Estética de cuaderno de estudio en verde petróleo adaptada desde móvil (`320 px` / `375 px`) hasta escritorio en dos columnas.
- **Ejecución directa (`file://`):** Sin módulos ES ni peticiones a archivos locales, pensada para funcionar abriendo `index.html` directamente en el navegador.
- **Pruebas automatizadas:** Tests unitarios de la lógica pura con el runner nativo de Node (`node --test`), sin dependencias externas.

## 📂 Estructura del proyecto

```text
MyStudyDiaryAI/
├── .gitignore                # Exclusiones compartidas del repositorio (.env y .env.*)
├── README.md                 # Documentación del proyecto
├── index.html                # Estructura de la web
├── styles.css                # Estilos y diseño responsive
├── app.js                    # Lógica de fechas locales, rachas, mapa de calor y persistencia
└── tests/
    └── heatmap.test.js       # Pruebas unitarias con node --test
```

## 💻 Cómo usarlo

No requiere servidor ni instalación:

1. Clona este repositorio (o descarga sus archivos):
   ```bash
   git clone https://github.com/D-CODE5/MyStudyDiaryAI.git
   ```
2. Haz doble clic en `index.html` para abrirlo directamente en tu navegador.

### Ejecutar las pruebas (opcional)

Con Node.js instalado, ejecuta en la raíz del proyecto:

```bash
node --test
```
