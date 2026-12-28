[README.md](https://github.com/user-attachments/files/36923227/README.md)
# Suite Clínica MSK (ICS · APiC / CatSalut)

Estructura base de carpetas del repositorio (sin código fuente todavía).

## Flujo de trabajo en varios ordenadores
1. Sube esta estructura a un repositorio en GitHub.
2. En cualquier ordenador donde uses Antigravity, clona el repositorio (o ábrelo desde GitHub).
3. Haz cambios, guarda y sube (`commit` + `push`) para mantener todo sincronizado.

## Qué irá en cada carpeta cuando confirmemos el siguiente paso
- `docs/`: documentos maestros en Markdown (`00_MASTER_ECOSYSTEM.md`, `01_Logica_Triaje_FisioAPiC.md`, `02_MODULE_CERVICAL.md`, `03_MODULE_EEII.md`, `03_Clasificacion_Dolor_Cronico_CIE11.md`).
- `archivos pdf/`: PDFs oficiales de Canal Salut intactos (Cervical y EEII S02–S07, más Lumbar y Espatlla).
- `src/data/`: esquemas JSON de datos clínicos (`shared/`, `eeii/`, lumbar, hombro, cervical).
- `src/engine/`: lógica de cálculo y triaje.
- `src/exercises/`: catálogo de ejercicios y conexión con PDFs de Canal Salut.
- `src/ui/`: módulos visuales y componentes reutilizables.
