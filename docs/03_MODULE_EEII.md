# 03_MODULE_EEII — Especificación Clínica y Técnica (`v1.0.0`)

Especificación consolidada para el módulo **Extremidad Inferior (EEII)** de la Suite Clínica MSK (ICS · APiC / CatSalut), estructurado como **1 módulo padre con sub-selector interno (`Rodilla` | `Cadera / Ingle / Posterior` | `Mixto / Cribado cruzado`)**.
*Fuentes consolidadas: ambos cuadernos EEII, PEAK Guide (Knee OA), bisagra de rodilla, bisagra de cadera, Guia de lesions musculoesquelètiques agudes (SEFID), Pla funcional FisioAPiC y Protocol BSA 2026.*

---

## 1. Filtro 0 — Seguridad Clínica y *Red Flags* (Bloqueo Inmediato)

| Categoría | Criterios EEII (Rodilla / Cadera) | Acción / Destino |
| --- | --- | --- |
| **Infección / Artritis séptica** | Calor, eritema, derrame agudo tenso, fiebre (`>38 °C`), escalofríos, incapacidad total de carga/flexión, inmunosupresión, infiltración/cirugía reciente. | **Urgencias INMEDIATA.** |
| **Fractura aguda / Ottawa Knee Rules** | Traumatismo/caída + ≥55 años, dolor aislado rótula, dolor cabeza peroné, incapacidad flexión 90° o incapacidad de dar 4 pasos (Sn ~98–100%). | **Urgencias / RX urgente.** |
| **Vascular (TVP / Isquemia)** | Edema unilateral pantorrilla (`>3 cm`), calor, eritema, dolor gemelar profundo, inmovilización/viaje/cirugía/neoplasia (Wells); frialdad distal o ausencia pulsos. | **Urgencias INMEDIATA.** |
| **SONK / SIFK / Necrosis avascular / Fractura estrés** | Dolor medial súbito intenso (`>55–60 años`, osteoporosis, corticoides) o dolor inguinal/rama isquiática persistente (corredores/metabólico); dolor reposo/nocturno desproporcionado. | **Derivación preferente (RM + descarga protegida).** |
| **Neoplasia / Tumor óseo** | Antecedente oncológico, dolor óseo profundo no mecánico, nocturno invariable, pérdida de peso (`>5–10%` en 3–6 meses), masa adherida. | **Derivación preferente AP / COT-Oncología.** |
| **Neurológico / Cauda equina** | Anestesia silla de montar, disfunción esfinteriana, déficit motor progresivo (pie caído, fallo cuádriceps), pérdida ROT rotuliano / L2–S1. | **Urgencias (si cauda equina / déficit rápido).** |
| **Exclusiones FisioAPiC** | Traumatismo directo/indirecto agudo o con secuela/inestabilidad persistente; derrame activo/calor; bloqueo mecánico meniscal verdadero; bursitis prepatelar aguda; prótesis reciente (`Z96.64/65`); edema óseo subcondral/condropatía IV en RMN; artropatía inflamatoria (rigidez `>45–60 min`). | **NO APiC → COT / Reumatología / SR.** |

---

## 2. Filtro 1 — Exploración por Capas (*Layering Concept*) y Submódulos

**Orden clínico obligatorio (evita contaminar el examen con provocación temprana):**
1. **Capa 1 — Dinámica y proximal:** Marcha, alineación, *Single-Leg Squat* / *Step-down*, bisagra de cadera, lumbar y sacroilíaca (clúster Laslett si dolor posterior/glúteo).
2. **Capa 2 — Extraarticular y tendinosa:** Palpación selectiva, fuerza (MRC / HHD `LSI`), dorsiflexión tobillo (`WBLT`), carga tendinosa progresiva.
3. **Capa 3 — Articular / Capsular / Ligamentosa / Meniscal-Labral:** `Sweep test` (derrame), goniometría bilateral (en rodilla **extensión terminal 0°** y flexión; en cadera **flexión ≥95° y rotación interna**), juego articular y pruebas específicas.
4. **Capa 4 — Alta provocación al final:** Omitir estrés ligamentoso/meniscal agresivo si fase aguda o bloqueo.

### A. Submódulo **Rodilla** (`knee.schema.json`) — Clústers y Badges de Evidencia
| Entidad / CIM-10 | Prueba / Clúster | Métricas reportadas en fuentes | Badge UI / Nota |
| --- | --- | --- | --- |
| **OA rodilla (`M17`)** | **NICE NG226** (≥45 años + dolor actividad + rigidez `≤30 min`) / *Modificado* | NICE: Sn `0.84`, Sp `0.85`, LR+ `5.60`, LR- `0.19` (AUC `0.85`). Mod.: Sn `0.89`, Sp `0.85`, LR+ `5.93`, LR- `0.13` (AUC `0.87`). | **Alta.** Diagnóstico clínico sin RX rutinaria. |
| **OA rodilla (`M17`)** | **Clúster de Décary** (edad + IMC + malalineación + crepitación + falta extensión pasiva) | Confirm.: **LR+ `13.6`** (`6.5–28.4`). Excl.: **LR- `0.11`** (`0.06–0.20`). | **Alta (Referencia).** |
| **DFP (`M22`)** | **Test de Sentadilla (*Squat*)** | Sn `91–94%`, Sp `46–50%`, LR- ~`0.15–0.20`. | **Alta sensibilidad.** Complementar con *Step-down* + checklist Herrington (`0–10`). |
| **DFP (`M22`)** | **Anterior Knee Pain Provocation Test** (unipodal 60°, 45 s; corte `≥1.25/10`) | Sn `82%`, Sp `89%`, LR+ `7.6`. | **Monitor funcional.** No discrimina entre DFP, TR, Osgood ni Sinding-Larsen. |
| **DFP (`M22`)** | **Signo de Clarke (*Patellar Grind*)** | Sn `28–48%`, Sp `67–75%`, LR+ ~`1.5`. | **Desaconsejado aislado** (falsos positivos). |
| **TR (`M76.5`)** | **Royal London Hospital** (+ palpación polo inf. + SLDS 25°) | Sn `88%`, Sp `98%` (n=30). | **Moderado.** Diferencia TR de Hoffa (Hoefus: > dolor en extensión). |
| **Inestabilidad rotuliana** | **Moving Patellar Apprehension Test** | Sn `100%`, Sp `88.4%` (estudio único). | **Moderado.** Sin validación externa. |
| **Menisco (`M23.2`)** | **Palpación interlínea** (Smith 2015) | Sn `83%`, Sp `83%`. | **Moderado.** Mejor prueba aislada. |
| **Menisco (`M23.2`)** | **Thessaly 20°** (revisión 2015) | Sn `64%`, Sp `53%`. | **Limitado aislado.** |
| **Menisco (`M23.2`)** | **Clúster Lowery / combinado** (McMurray + Thessaly + interlínea + hiperflexión) | Sn `70–85%`, Sp `75–90%`, LR+ `>3–5` (≥3+). | **Preferir clúster.** Finochietto/Jump: sin validación formal. |
| **LCM** | **Clúster Kastelein 2008** (fuerza ext. + rotación + dolor/laxitud valgo 30°) | Valgo dolor: Sn `78%`, Sp `67%`; laxitud: Sn `91%`, Sp `49%`. Clúster dolor LR+ `4.8`; + laxitud LR+ `6.4`. | **Moderado.** Útil para descartar. |
| **LCL** | **Estrés en varo** | Sn `25%`, Sp no reportada. | **Débil.** |
| **LCA** | **Pivot-Shift** (Benjaminse 2006) / **Lever Sign (Lelli)** | Pivot: Sn `24%`, Sp `98%`. Lever: Sn `94%` despierto / `98%` anestesiado (estudio fundador sesgado). | Losee, Dejour, Slocum, Hughston Jerk: **cuestionable** (sin precisión validada). Cajón ant. `>6 mm`. |
| **LCP / PLC** | **Quadriceps Active** / **Reverse Pivot-Shift** / **Dial Test** | Quad Active: Sn `53%`, Sp `98%`. Rev. Pivot: Sn `26%`, Sp `95%` (LCP). Dial: fiab. intra `0.83–0.89`, inter `0.74–0.83` (validez desconocida). | Confirmación LCP. |
| **SBIT (`M76.3`)** | **Compresión de Noble** + historia clínica | Precisión limitada (por exclusión). | Modelo compresivo (2–3 cm proximal epicóndilo lat. a ~30°). |

*Otros DDx Rodilla:* Grasa de Hoffa, plica suprapatelar, *pes anserinus* (3–5 cm distal interlínea medial), Osgood-Schlatter / Sinding-Larsen-Johansson, dolor referido cadera (`FADIR/FABER`), radiculopatía `L3–L4` (*Prone Knee Bend*, ROT rotuliano).

### B. Submódulo **Cadera / Ingle / Posterior** (`hip.schema.json`) — Clústers y Badges
| Entidad / CIM-10 | Criterio / Prueba | Métricas reportadas | Badge UI / Nota |
| --- | --- | --- | --- |
| **Coxartrosis (`M16`)** | Dolor ingle/anterior, dificultad calzarse/salir coche, rigidez breve, pérdida RI/flexión (patrón capsular). | — | En GTPS calzarse no suele doler. |
| **FAI (Warwick 2016)** | Tríada: síntomas (signo en C) + signos clínicos + imagen (*cam/pincer/mixto*). **FADDIR** (Reiman 2015) / **FPAW** (Ranawat 2017). | FADDIR: **Sn `99%`, Sp `5%`**. FPAW (FAI): Sn `61%`, Sp `56%`. | FADDIR **solo descarta**, no confirma. McCarthy: sin validación. |
| **Displasia / Microinestabilidad** | *Beighton* + **HEER** / **AB-HEER** (2017) / **FPAW ext.** | HEER: Sn `71%`, Sp `85.1%`. AB-HEER: Sn `80.6%`, Sp `89.4%`. FPAW inest.: Sn `67%`, Sp `70%`. | **Moderado** (estudios únicos). Descartar displasia en mujeres jóvenes confundidas con FAI. |
| **GTPS (`M70.6`)** | Palpación trocánter mayor (reloj Falvey: med. 12 h, mín. 1 h) + **SLS 30 s** (`≥2/10`) + **ADD / ADD-R** (Grimaldi 2016). | Palpación: Sn `80%`, Sp `46.7%`, LR- `0.43`. ADD: Sn `20%`, Sp `68.7%`. **ADD-R: Sn `38%`, Sp `93.3%`.** | Diagnóstico: palpación + `≥1` provocativo. SLS (+) útil para confirmar. |
| **Ingle / Aductores (Doha)** | Clasificación Doha + **Copenhagen Squeeze Test** (Thorborg). | Semáforo: `0–2` verde, `3–5` ámbar, `>6` rojo. | Dolor focal inserción + resistencia + estiramiento. |
| **Tendinopatía proximal isquiosural** | Puente bipodal → unipodal → palanca larga → peso muerto. | Calentamiento + dolor 24 h tras sprint/sedestación/estiramiento. | DDx: avulsión/rotura aguda (*pop*), fractura estrés rama isquiática, apofisitis, pinzamiento isquiofemoral. |
| **Síndrome glúteo profundo** | Exclusión (tras lumbar `L4–S1` y Laslett SIJ) + **HCLK**. | HCLK: Sn `100%`, Sp `60%` (gold standard poco claro). | **Cuestionable.** Combinar con *Slump*/neurodinamia ciática. |
| **Fractura estrés fémur** | **Fulcrum Test** (Reiman 2015). | Sn `88–93%`, Sp `13–75%`. | **Moderado** para excluir; imagen confirma. |

---

## 3. Filtro 2 — RPS/ABCDEFW, PROMs, *Core Set* y Codificación

- **Subjetivo:** RPS Form (*Health Seeking Question*, escucha inicial sin interrumpir), comportamiento 24 h, banderas amarillas/mitos («hueso con hueso», desgaste por ejercicio) y banderas rosas (capacidad conservada).
- **`WOMAC` bruto (`0–96`, oficial FisioAPiC):** 24 ítems (`0–4`): Dolor (5: `0–20`) + Rigidez (2: `0–8`) + Función (17: `0–68`). `% = (bruto / 96) × 100`.
  - `0–23/96` (`≤24%`, CIF `.0–.1`): **Baja complejidad óptima (FisioAPiC)**.
  - `24–35/96` (`25–36%`, CIF `.2` bajo): **Asumible en FisioAPiC** si estable y sin IT.
  - `36–47/96` (`37–49%`, CIF `.2` alto): **Zona corte SR**.
  - `≥48/96` (`≥50%`, CIF `.3` grave): **Exclusión directa APiC → SR / valorar COT**.
- **Transversales:** `EVA (0–10)`, `Barthel` (`≥80`), `Prueba de suelo`, `EQ-5D-5L` (niveles `1–2`, `EQ-VAS ≥60`).
- **Complementarios:** Rodilla: `AKPS/Kujala` (MCID `8–10`), `KOOS` (MCID `8–10`), `IKDC`/`Lysholm`/`Tegner`/`Marx`, `Core Set OARSI` (`30s-CST`, `40m-FPWT`, `SCT`), `HHD` (`LSI ≥85–90%`), `WBLT`. Cadera: `HOOS`, `Copenhagen Squeeze`, `HHD`. Comunes: `PSFS` (MCID `2`), `TSK-11` (`>27`), `PSEQ` (`>40`).
- **CIM-10:** FisioAPiC `M17`, `M16`, `M22`, `M70.6`. Fuera de APiC: `M23.2`, `M76.5`, `M76.3`, `Z96.64/65`.
- **CIE-11 (`CAL-CP` si `> 3 meses`):**
  - `MG30.02` Dolor crónico primario extremidades (`ID 413174579`).
  - `MG30.31` Secundario estructural — Artrosis (`ID 1613844891`).
  - `MG30.30` Inflamatorio (infección `1288724318`, cristales `1763508894`, autoinmune `2083458732`).
  - `MG30.20` Postraumático (`1627253733`) / `MG30.21` Posquirúrgico (artroplastia `500225460`).
  - `8D8A.0` SDCR (Budapest: Tipo I `8D8A.00` `2067142665`, Tipo II `8D8A.01` `1415867395`).

---

## 4. Filtro 3 — Imagen, Destinos y Prescripción Terapéutica

### A. Imagen (*Choosing Wisely* + Protocolo BSA 2026)
- No pedir RX/RM rutinaria en OA típica (NICE), DFP ni dolor atraumático sin *red flags*.
- **Los 3 daños del uso inapropiado:** (1) medicalización / etiquetado nocebo por hallazgos incidentales, (2) cascada diagnóstica y procedimientos innecesarios (p. ej., artroscopia en OA/LMD sin bloqueo), (3) costes y retraso del tratamiento activo.
- **BSA 2026 previo a COT cadera (`OC AD00001`):** RX pelvis en carga + axial de cadera + manejo farmacológico y rehabilitador previo.

### B. Destinos Asistenciales
- **Urgencias:** Artritis séptica, TVP/isquemia, fractura aguda (Ottawa +), cauda equina / déficit motor rápido.
- **Reumatología (`OC AD00001`):** Ritmo inflamatorio (`ASAS ≥4/5`, rigidez `>45–60 min`), VSG/PCR o HLA-B27+, artritis microcristalina/autoinmune.
- **COT (`OC AD00001`):** *Preferente:* fracturas, tumores óseos, limitación muy grave ABVD / IT invalidante. *Ordinaria:* OA III–IV quirúrgica/infiltrable, artrosis secundaria postraumática, coxartrosis severa o en joven, deformidad sintomática, edema óseo/rotura meniscal-ligamentosa/condropatía IV en RMN, femoropatelar quirúrgico, trocanteritis refractaria tras RHB.
- **Unidad del Dolor (`PADEICS`):** `EVA >6` refractario al 3.er escalón OMS, intolerancia oral, opioides altos o intervencionismo.
- **SR (`11–19 pts`):** `WOMAC ≥36/96` (excl. directa `≥48/96`), `MRC ≤4/5`, inestabilidad/fallos, flexión rodilla `<90°` o cadera `<95°`, Trendelenburg franco, `Z96.64/65`, no suelo / `Barthel <80`, fracaso grupo FisioAPiC o recaída `≥3 meses` tras alta SR.
- **FisioAPiC (`7–10 pts`, `9E CONS`):** `M16`/`M17`/`M22`/`M70.6` `>6 sem` (o `≥3 ep./año`), `EVA ≤6`, sin derrame/calor/trauma, `MRC 5/5`, flexión rodilla `≥90°` / cadera `≥95°`, `WOMAC ≤35/96`, suelo autónomo, `Barthel ≥80`, `EQ-5D` 1–2 (`VAS ≥60`), no grupo último año, compromiso grupal.
- **EAP:** Agudo/subagudo (`<6 sem`) sin *red flags* ni criterios de urgencia/COT (*PEACE & LOVE*).

### C. Guiones de Comunicación (*nocebo-free*) y Estrategias por Fenotipo
- **OA (`GLA:D` / `OARSI` / `PEAK`):** Desactivar mito «hueso con hueso / desgaste irreversible». Cartílago como esponja que requiere movimiento. Bandas rojo→verde→azul→negro. Fraccionar caminatas para apagar brote nocturno. Fuerza `2–3 d/sem`, `60–80% 1RM`, `RPE 7–8/10`, `3–4×8–12` + `150 min/sem` aeróbico (`≥8–12 sem` → mantenimiento `1–2 d/sem`). No artroscopia de limpieza en OA/LMD sin bloqueo.
- **DFP (`JOSPT` / `bisagra de rodilla`):** Fuerza combinada cadera + rodilla `3 d/sem` (`RPE 7–8/10`), romper *signo del cine* cada 45–60 min, `WBLT` si rigidez tobillo, evitar *boom-and-bust*.
- **Tendinopatía rotuliana (`PTLE`, Breda 2021 / Malliaras):** (1) Isométricos 70% MVC (`5×45 s`) → (2) Isotónicos HSR cada 48 h (`15RM→6RM`, `3-0-3`) → (3) Almacenamiento energía (máx. 3/sem) → (4) Retorno deportivo (SLDS 25° diario como monitor 24 h).
- **LMD (`ESSKA 2024/2025`):** `2–3 d/sem`, 8–12 sem (ROM, fuerza, control unipodal).
- **SBIT:** Fuerza glúteo medio/mayor y cuádriceps `3 d/sem`, cadencia carrera (`+5–10%`), llano antes de descensos. Evitar estiramiento agresivo BIT.
- **GTPS (`M70.6`):** Evitar compresión/aducción (no apoyarse en una cadera, no cruzar piernas, almohada entre rodillas al dormir de lado) + carga progresiva glútea.
- **FAI (`Warwick` / `bisagra de cadera`):** Educación + *EPIC* + control pélvico y fuerza glútea/core (ej. plancha lateral). Para decisiones compartidas: en el metaanálisis citado por M. Reiman (~35 estudios), ~74% vuelve al deporte tras cirugía, pero ~57% al mismo nivel y ~17% satisfecho al mismo nivel.
- **Alta Funcional (`SEFID`):** Función demostrable (no solo dolor/tiempo), estabilidad 24 h sin derrame, `LSI ≥90%` (DFP/deporte), mejora `≥MCID` (`WOMAC`/`KOOS`/`AKPS`/`PSFS`), alta autoeficacia (`PSEQ`) y mantenimiento `1–2 d/sem`.

---

## 5. Conexión Canal Salut (`exercici-extremitat-inferior-S02..S07-2025.pdf`)

*Atención: prefijo **SINGULAR** `exercici-extremitat-inferior-`. Portal oficial: `https://canalsalut.gencat.cat/fisioapic-extremitatsinferiors`.*

| Código | Archivo PDF | Nivel | Fase clínica y ejemplos verificados del PDF |
| --- | --- | --- | --- |
| `EEII_S02` | `exercici-extremitat-inferior-S02-2025.pdf` | Inicial 1 | Fase 1 (sem 1–3, `RPE 3–4/10`). Verificados: extensión cadera de pie con soporte, flexión cadera con silla, extensión pierna sentado, media flexión piernas. |
| `EEII_S03` | `exercici-extremitat-inferior-S03-2025.pdf` | Inicial 2 | Fase 1 (sem 1–3, `RPE 4–5/10`). Verificados: *la cloïssa*, fortalecimiento glúteos lateral, balanceo atrás cuadrupedia. |
| `EEII_S04` | `exercici-extremitat-inferior-S04-2025.pdf` | Intermedi 1 | Fase 2 (sem 4–8, `RPE 5–6/10`). Verificados: extensión cuádriceps sentado con goma, extensión pierna con goma. |
| `EEII_S05` | `exercici-extremitat-inferior-S05-2025.pdf` | Intermedi 2 | Fase 2 (sem 4–8, `RPE 6–7/10`). Verificados (`5.2`): bajada de escalón, elevación de gemelos. |
| `EEII_S06` | `exercici-extremitat-inferior-S06-2025.pdf` | Avançat 1 | Fase 3 (sem 9–12, `RPE 7–8/10`). Readaptación funcional, equilibrio, cargas. |
| `EEII_S07` | `exercici-extremitat-inferior-S07-2025.pdf` | Avançat 2 | Fase 3 (sem 9–12, `RPE 7–8/10`). Verificados (`7.2`): estiramiento glúteo sentado, estiramiento gemelo en pared. |

---

## 6. Estructura de Acordeones (`EeiiModule.tsx`)
Selector superior interno: **`Rodilla`** | **`Cadera / Ingle / Posterior`** | **`Mixto (Cribado cruzado)`**.
1. **Anamnesis RPS y Seguridad (Filtro 0):** *Health Seeking Question*, mecanismo, *red flags*, Ottawa, Wells, SONK/SIFK, exclusiones FisioAPiC.
2. **Patrón 24 h y Fenotipado (Filtro 1A):** Rigidez matutina (`≤30` vs `>45–60 min`), dolor nocturno, carga, signos inflamatorios (ASAS), selector **painDETECT**.
3. **Exploración por Capas y Clústers (Filtro 1B):** Capas 1–4 filtradas según articulación activa (con cribado cruzado automático de cadera en rodilla anterior y lumbar/Laslett en cadera posterior), badges de evidencia/limitación y DDx.
4. **Banderas, PROMs y Codificación (Filtro 2):** **Modo Paciente WOMAC (`0–96`)**, `EVA`, `Barthel`, suelo, `EQ-5D-5L`, opcionales (`AKPS`/`KOOS`/`HOOS`/`Core Set OARSI`/`PSFS`/`TSK-11`/`PSEQ`), CIM-10, CIF y CIE-11 `CAL-CP`.
5. **Estratificación, Imagen y Prescripción (Filtro 3):** Score CatSalut `6–19`, destino, bloqueador *Choosing Wisely* (3 daños + BSA 2026), tarjetas de guiones *nocebo-free*, Prescriptor `S02–S07` (`pdf-lib`) y exportación eCAP/SOAP (CA/ES).
