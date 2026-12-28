# 00_MASTER_ECOSYSTEM — Suite Clínica MSK (ICS · APiC / CatSalut)

Documento maestro de arquitectura, gobierno clínico, catálogo Canal Salut y guía de migración modular para **Antigravity** y **GitHub**.

---

## 1. Visión del Ecosistema (4 Regiones)

La **Suite Clínica de Cribratge Musculoesquelètic (ICS · APiC / CatSalut)** es una aplicación web bilingüe (**CA / ES**), orientada a Atención Primaria (EAP / FisioAPiC), sin almacenamiento de datos identificativos en servidor (cumplimiento RGPD), compilada en **un único archivo portable (`Suite_Clinica_MSK_ICS.html`)** para uso local, intranet ICS o GitHub Pages.

| Módulo | Versión | Estado | PROM Principal | Ruta PDF Canal Salut (`archivos pdf/`) |
| --- | --- | --- | --- | --- |
| **1. Columna Lumbar** | v9.2.0 | Implementado | Roland-Morris (RMDQ, 0–24; corte ≤13 vs ≥14) | `exercicis-columna-lumbar-S02..S07-2025.pdf` |
| **2. Espatlla / Hombro (SDRMR)** | v1.2.0 | Implementado | SPADI (0–100%; corte <40% vs ≥40%) | `exercicis-espatlla-S01,S03..S07-2025.pdf` *(y legado 3.3/5.1/5.2/7.1/7.2 si aplica)* |
| **3. Columna Cervical** | v1.0.0 | Documento listo (`02_MODULE_CERVICAL`) | Northwick Park (NPQ, 0–100%; corte <40% vs ≥40%) | `exercicis-columna-cervical-S02..S07-2025.pdf` |
| **4. Extremidad Inferior (EEII)** | v1.0.0 | Documento listo (`03_MODULE_EEII`) | WOMAC bruto (0–96; corte ≤35 vs ≥36; excl. ≥48) | `exercici-extremitat-inferior-S02..S07-2025.pdf` *(prefijo SINGULAR)* |

**Decisión de arquitectura para EEII:** 1 solo módulo de nivel superior (`EEII`) con selector interno de 3 modos (`Rodilla` | `Cadera / Ingle / Posterior` | `Mixto / Cribado cruzado`). Motivo: comparten `WOMAC (0–96)`, cortes CatSalut, catálogo PDF único (`exercici-extremitat-inferior-*`) y solapamiento diagnóstico frecuente (cadera referida a rodilla; coexistencia en ~70% de dolor crónico de cadera). Los esquemas, pruebas y DDx sí se desacoplan en `knee.schema.json` y `hip.schema.json`.

---

## 2. Separación de Roles: Antigravity vs. GitHub vs. HTML Portable

- **Antigravity (entorno/IDE de desarrollo con IA):** Carpeta local con el proyecto modular React 19 + TypeScript + Vite. Aquí se crean y modifican archivos pequeños uno a uno sin regenerar el HTML monolítico.
- **GitHub (`emmarc0811-arch/cribado-lumbar-db`):** Repositorio remoto en la nube que cumple **dos funciones**:
  1. Almacenar los **PDFs oficiales intactos de Canal Salut** en `archivos pdf/` (servidos vía `raw.githubusercontent.com` para la fusión en cliente con `pdf-lib` respetando licencia *CC BY-NC-ND 4.0* y atribución *ProET-CFC*).
  2. (Opcional recomendado) Guardar el **código fuente modular** con control de versiones y, si se desea, desplegar el HTML compilado en GitHub Pages.
- **`Suite_Clinica_MSK_ICS.html` (artefacto compilado):** Salida única generada por `npm run build` con `vite-plugin-singlefile`. No se edita a mano; se regenera tras cada turno de cambios y se lleva al CAP / descarga portable.

---

## 3. Estructura Modular Recomendada del Repositorio

```text
suite-clinica-msk-ics/
├── docs/                                # Fuentes maestras (copiar desde APPs)
│   ├── 00_MASTER_ECOSYSTEM.md
│   ├── 01_Logica_Triaje_FisioAPiC.md
│   ├── 02_MODULE_CERVICAL.md
│   ├── 03_MODULE_EEII.md
│   └── 03_Clasificacion_Dolor_Cronico_CIE11.md
├── archivos pdf/                        # PDFs oficiales Canal Salut intactos (espejo local / repo GitHub)
├── src/
│   ├── data/
│   │   ├── shared/
│   │   │   ├── catsalut_taula3.json     # Sincronizar pesos 6–19 pts con módulo Lumbar actual
│   │   │   ├── cie11_calcp.json         # Ramas MG30.0–MG30.5 + Foundation IDs + Budapest
│   │   │   ├── eq5d5l.json              # EQ-5D-5L + EQ-VAS (CA/ES)
│   │   │   └── paindetect.json          # Confirmado (Freynhagen 2006): rango -1..38 (cortes ≤12 / 13–18 / ≥19)
│   │   ├── lumbar.schema.json
│   │   ├── shoulder.schema.json
│   │   ├── cervical.schema.json
│   │   └── eeii/
│   │       ├── eeii.shared.schema.json
│   │       ├── knee.schema.json
│   │       └── hip.schema.json
│   ├── engine/
│   │   ├── sharedTriage.ts              # Filtros 0–3, CIF, Barthel/suelo, EQ-5D, CAL-CP, Semáforo 24–48h
│   │   ├── lumbarEngine.ts
│   │   ├── shoulderEngine.ts
│   │   ├── cervicalEngine.ts            # NPQ (/36 vs /32), Wainner, 5D-3N, NPTF I–IV
│   │   └── eeiiEngine.ts                # WOMAC (/96 y %), NICE/Décary, Ottawa, ROI Rodilla/Cadera
│   ├── exercises/
│   │   └── canalSalutCatalog.ts         # Catálogo unificado (Lumbar, Hombro, Cervical, EEII) + pdf-lib
│   ├── ui/
│   │   ├── components/                  # Accordion, TrafficLight, BodyChartSVG, PatientMode, PdfPrescriberModal, EcapExport
│   │   ├── LumbarModule.tsx
│   │   ├── ShoulderModule.tsx
│   │   ├── CervicalModule.tsx
│   │   └── EeiiModule.tsx
│   └── App.tsx                          # Selector 4 regiones + CA/ES + descarga portable
├── package.json
├── tsconfig.json
└── vite.config.ts                       # Con vite-plugin-singlefile
```

---

## 4. Reglas Clínicas Transversales Obligatorias (Todas las Regiones)

1. **Árbol de Decisión (Filtros 0 → 3):**
   - **Filtro 0:** Seguridad / *Red Flags* → **Urgencias Hospitalarias** (bloqueo inmediato).
   - **Filtro 1:** Etiología específica / ritmo inflamatorio (ASAS) / PAOs / cirugía → **Reumatología**, **COT**, **Unidad del Dolor** o **SR**.
   - **Filtro 2:** Cronología (`< 6 sem` sin *red flags* ni déficit motor grave → manejo activo en **EAP**, sin imagen rutinaria; `> 6 sem` o `≥ 3 ep./año` → Filtro 3).
   - **Filtro 3 (Regla de Oro):** Basta superar **UN único umbral** biológico, funcional (PROM/suelo/Barthel), emocional o contextual para romper Baja Complejidad (`7–10 pts` → **FisioAPiC `9E CONS`**) y clasificar en Media-Alta (`11–19 pts` → **SR**). Excluida Fragilidad `R54` en esta matriz.
2. **Deslindamiento estricto FisioAPiC:** Solo patologías crónicas mecánicas inespecíficas de base degenerativa o por sobrecarga (`> 6 sem`). Excluye traumatismos directos o indirectos agudos o con secuela/inestabilidad persistente.
3. **Semáforo del Dolor y Regla 24–48 h:**
   - **Verde (EVA 0–2/3):** Progresar según rendimiento (RPE/reps).
   - **Ámbar (EVA 3–4/5):** Tolerable si no escala intra-sesión y retorna al basal en `≤ 24 h` (`48 h` si irritable) sin más derrame ni rigidez matutina.
   - **Rojo (EVA > 5 o brote > 24–48 h):** *Hold / Step-back* (reducir volumen/carga 20–30% o bajar 1 nivel 48–72 h sin reposo absoluto).
4. **Modulación según mecanismo predominante:**
   - *Nociceptivo baja irritabilidad:* Progresión por rendimiento objetivo.
   - *Nociceptivo irritabilidad moderada/alta:* Isométricos/descarga + control estricto 24–48 h.
   - *Nociplástico / alta kinesiofobia (`TSK-11 > 27` / STarT Back Alto):* Progresión **contingente al tiempo** (~70% tolerancia inicial, +10–15% semanal).
5. **CIE-11 (`CAL-CP` / Korwisi):** Activar solo si evolución `> 3 meses`. Para dolor primario (`MG30.0`), exige *distress* `≥ 3` O interferencia `≥ 3` (NRS 0–10). En dolor secundario (`MG30.2`, `MG30.3`, `MG30.5`) añadir código de enfermedad subyacente. No aplicable a cefaleas ni dolor orofacial (remitir a ICHD-3 / ICOP).
6. **Requisitos eCAP:**
   - *FisioAPiC (`9E CONS` / `FIS01`):* CIM-10, EVA, EQ-5D, PROM regional, prueba de suelo, anotación en MEA[P], sin imagen previa.
   - *SR (`OC AD00001`):* CIM-10 + confirmación de ausencia de *red flags* sin filiar, cronología + EVA, exploración física/neurológica + suelo/Barthel, desglose CIF + PROM + EQ-5D.
7. **Licencia PDFs Canal Salut:** Arquitectura `ICS_COVER_PAGE_PLUS_INTACT_OFFICIAL_PDF` (*CC BY-NC-ND 4.0*, *ProET-CFC*): portada propia + PDF original intacto fusionado con `pdf-lib` + fallback QR al portal oficial.

---

## 5. Checklist de QA y Correcciones Obligatorias Antes de Producción

- [ ] **HTML `<meta name="description">`:** Corregir `"3 nivells"` → `"4 nivells"` (alinear con las tarjetas de inicio).
- [ ] **Escala Borg CR10 / RPE (`es`):** Sustituir `Nivell` → `Nivel` e `Intermedi` → `Intermedio`.
- [ ] **Nombre limpio del archivo portable:** Publicar/descargar como `Suite_Clinica_MSK_ICS.html` (sin sufijo `(1)`).
- [ ] **Ruta base GitHub Raw:** Unificar a `https://raw.githubusercontent.com/emmarc0811-arch/cribado-lumbar-db/main/archivos%20pdf/`.
- [ ] **Prefijo singular en EEII:** Confirmar que los 6 PDFs en GitHub se llaman exactamente `exercici-extremitat-inferior-S02-2025.pdf` ... `S07-2025.pdf` (singular `exercici-`), frente a plural `exercicis-` en Cervical/Lumbar/Hombro.
- [x] **URL portal Cervical en Canal Salut (RESUELTO):** URL oficial confirmada: `https://canalsalut.gencat.cat/ca/professionals/desenvolupament-professional/ordenacio/fisioterapeutes-atencio-primaria-comunitaria/exercicis-rehabilitacio-cervicals/`.
- [x] **Rango y cortes `painDETECT` (RESUELTO — Freynhagen et al., 2006):** Suma de 7 ítems sensoriales (`0–5` = `0–35`) + patrón de evolución del dolor (`-1`, `0` o `+1`) + irradiación (`0` o `+2`); ítems 1–3 de intensidad no puntúan. Rango total real: **`-1` a `38`** (solo enteros). Cortes: **`-1 a 12` (`≤12`)** componente neuropático poco probable (`<15%`), **`13–18`** resultado ambiguo/incierto, **`19–38` (`≥19`)** componente neuropático probable (`>90%`). Validación (estudio original, *Curr Med Res Opin* 2006;22(10):1911–1920): versión en papel Sn `85%`, Sp `80%`, VPP `83%` (versión digital/regresión logística: `84%` en los tres, AUC `0.91`).
- [ ] **Acceso intranet ICS:** Probar si los navegadores del CAP permiten peticiones a `raw.githubusercontent.com`. Si está bloqueado, servir los PDFs desde la misma intranet/carpeta local o mantener el fallback de portada + QR.
- [ ] **Carpeta Hombro (`S02`):** Verificar si la ausencia de `exercicis-espatlla-S02-2025.pdf` (están `S01` y `S03–S07`) es intencional en Canal Salut.
- [ ] **Validación cruzada Alt Empordà 2025:** Revisar manualmente las líneas específicas de rodilla/cadera en `Document de Coordinació Ap Locomotor Alt Emporda AP-AE desembre 2025.pdf` para confirmar cualquier matiz local adicional.
- [ ] **Taula 3 CatSalut (6–19 pts):** Reutilizar exactamente la misma tabla de pesos ya codificada en `Lumbar` (p. ej., Ejemplo 5.2 Cervical: Pericia `1` + 1 perfil `1` + equipo general `1` + presencial `3` + ≤15 h [6–8 ses.] `1` + grupal `1` = `8 pts`).

---

## 6. Secuencia de Trabajo en Antigravity (5 Turnos Quirúrgicos)

1. **Turno 1 — Modularización + QA heredado:** Extraer HTML monolítico a Vite + React 19 + TS + `vite-plugin-singlefile`, corregir literales y ruta `archivos%20pdf/`. Sin tocar lógica clínica de Lumbar ni Hombro.
2. **Turno 2 — Capa compartida:** Crear `cie11_calcp.json`, `paindetect.json` (verificado: `-1..38`), `sharedTriage.ts` y `canalSalutCatalog.ts`. Verificar compilación.
3. **Turno 3 — Módulo Cervical (`v1.0.0`):** Implementar `cervical.schema.json`, `cervicalEngine.ts` y `CervicalModule.tsx` usando `02_MODULE_CERVICAL.md`.
4. **Turno 4 — Módulo EEII (`v1.0.0`):** Implementar `eeii.shared.schema.json`, `knee.schema.json`, `hip.schema.json`, `eeiiEngine.ts` y `EeiiModule.tsx` usando `03_MODULE_EEII.md`.
5. **Turno 5 — Integración + Build + Pruebas:** Añadir tarjetas en `App.tsx`, ejecutar `npm run build` y probar cortes `NPQ` (`39%`/`40%`/`50%`), `WOMAC` (`35`/`36`/`48`), bloqueos *Red Flags*, exportación eCAP y fusión `pdf-lib`.
