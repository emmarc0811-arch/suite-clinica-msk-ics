### 03. Algoritmo de Clasificación del Dolor Crónico — CIE-11 (CAL-CP / Korwisi)
*Fuente consolidada de: Algoritme de Classificació de la Dolor Crònica CIE-11 (Korwisi et al., PAIN 2021 — Classification Algorithm for Chronic Pain [CAL-CP]).*

--------------------------------------------------------------------------------

#### 1. Prerrequisitos, Formulario Inicial y Especificadores (Extensión OMS)
1. **Criterio Temporal Obligatorio:** El dolor debe haber persistido o recurrido durante **> 3 meses** para clasificarse como dolor crónico. Si <= 3 meses -> END: No chronic pain.
2. **Exclusión del Algoritmo:** **NO aplicable a cefalea crónica ni dolor orofacial crónico** (primario ni secundario) -> remitir a **ICHD-3** (cefaleas) o **ICOP** (orofacial) y buscar el código en el *ICD-11 Coding Tool*.
3. **Evaluación Inicial de Especificadores (para CADA condición de dolor crónico independiente):**
   * **Intensidad media del dolor (última semana):** NRS 0–10.
   * **Patrón temporal:** (a) Persistente, (b) Recurrente con intervalos libres de dolor, (c) Persistente con crisis/ataques superpuestos.
   * **Malestar emocional relacionado con el dolor (*pain-related distress*, última semana):** NRS 0–10 (preocupación, indefensión, baja autoestima, ira).
   * **Interferencia funcional relacionada con el dolor (*pain-related interference*, última semana):** NRS 0–10 (trabajo, estudios, AVD).
   * *Uso en CIE-11:* Estos valores se convierten al esquema de severidad de la OMS (códigos de extensión). Además, en el **Dolor Crónico Primario (MG30.0)**, tener **Distress >= 3 O Interferencia/Discapacidad >= 3** es un **criterio diagnóstico obligatorio**.
4. **Regla de Multi-condición y Doble Parentesco:**
   * Revisar el mapa corporal (*pain location chart*) tras cada diagnóstico asignado: si queda dolor crónico sin explicar, volver al tronco inicial para asignar diagnósticos adicionales.
   * En todo **Dolor Crónico Secundario**, debe asignarse también el código CIE-11 de la enfermedad subyacente.
   * **Doble parentesco (*Double parenting*):** Algunas entidades de Nivel 3 pertenecen a dos categorías padre (ej. SDCR 8D8A.0 pertenece a MG30.0 y MG30.2; dolor neuropático central por lesión medular pertenece a MG30.50 y MG30.20), pero llevan un **único código diagnóstico**.
   * **Línea de costa diagnóstica (*Diagnostic shoreline*):** Los diagnósticos se codifican hasta 6 dígitos (Nivel 2); las entidades más específicas (Nivel 3–4) comparten el código de Nivel 2 y se distinguen mediante su **Foundation ID**.

--------------------------------------------------------------------------------

#### 2. Tronco Inicial de Decisión (Nivel Diagnóstico 1)
*Regla de entrada:* Evaluar primero presencia de *red flags* / historia sugestiva de dolor secundario (antecedente de cáncer o su tratamiento, inicio/intensificación tras cirugía o trauma, lesión/enfermedad del SNC/SNP, patología visceral inflamatoria/vascular/mecánica, enfermedad musculoesquelética inflamatoria, cambios estructurales MSK o enfermedad neurológica con impacto MSK).

* **Si hay indicadores de causa secundaria ->** Recorrer primero la(s) rama(s) de **Dolor Crónico Secundario** correspondiente(s).
* **Si NO hay indicadores de causa secundaria (y no se explica mejor por un dolor secundario) ->** Ir a **Dolor Crónico Primario (MG30.0)**.

##### Árbol de Categorías Principales (Nivel 1)
1. **¿Dolor causado por tumor activo O tratamiento oncológico distinto a cirugía?** *(Nota: si empezó tras cirugía oncológica -> ir a Rama 2 MG30.2)*
   * SÍ -> **MG30.1 Dolor crónico relacionado con el cáncer**.
2. **¿Inicio del dolor tras cirugía o trauma tisular (o mayor intensidad tras ellos) Y localizado/referido al área quirúrgica o traumática?**
   * SÍ -> **MG30.2 Dolor crónico posquirúrgico o postraumático**.
3. **¿Historia de lesión/enfermedad relevante del sistema nervioso somatosensorial (central o periférico) Y distribución neuroanatómicamente plausible?**
   * SÍ -> **MG30.5 Dolor crónico neuropático (posible -> evaluar probable/definitivo)**.
4. **¿Historia de disfunción/enfermedad de >= 1 órgano interno + localización compatible con patrones de dolor referido visceral + >= 1 prueba que demuestra la disfunción/enfermedad?**
   * SÍ -> **MG30.4 Dolor crónico visceral secundario**.
5. **¿Dolor en articulación, hueso, músculo, columna vertebral, tendón o tejido blando (espontáneo o al movimiento) + enfermedad MSK o neurológica con implicación MSK demostrada por exploración clínica o pruebas apropiadas?**
   * SÍ -> **MG30.3 Dolor crónico musculoesquelético secundario**.
6. **Si NO se explica mejor por un dolor crónico secundario -> Comprobar Distress >= 3 O Discapacidad funcional >= 3:**
   * SÍ -> **MG30.0 Dolor crónico primario**.
   * NO -> Evaluar MG30.Y (otro dolor crónico especificado) o MG30.Z (no especificado).

--------------------------------------------------------------------------------

#### 3. Ramas Clave para la App Musculoesquelética (Niveles 2 y 3)
##### A. Rama MG30.0 — Dolor Crónico Primario
*(Requiere Distress >= 3 O Discapacidad >= 3 y no explicarse mejor por dolor secundario)*
1. **¿Dolor en >= 4 regiones corporales (>= 3 cuadrantes corporales + esqueleto axial: cuello, espalda, tórax, abdomen)?**
   * SÍ -> **MG30.01 Dolor crónico generalizado (*Chronic widespread pain*)**.
     * ¿Asociado a trastornos del sueño + disfunción cognitiva + síntomas somáticos? -> **MG30.01 Síndrome de fibromialgia (ID 236601102)**.
2. **¿Dolor regional en extremidad iniciado por lesión nerviosa o trauma tisular + Criterios de Budapest (>= 1 síntoma en >= 3 categorías Y >= 1 signo en evaluación en >= 2 categorías: sensorial [hiperalgesia/alodinia], vasomotor, sudomotor/edema, motor/trófico)?**
   * SÍ -> **8D8A.0 Síndrome de Dolor Regional Complejo (SDCR / CRPS)** *(doble parentesco: MG30.0 y MG30.2)*.
     * ¿Daño nervioso periférico discreto demostrado (exploración/EMG)? -> SÍ: **8D8A.01 SDCR Tipo II (ID 1415867395)** *(si los signos exceden el territorio nervioso; si no -> ir a rama neuropática MG30.5)*. NO: **8D8A.00 SDCR Tipo I (ID 2067142665)**.
3. **¿Dolor en músculos, huesos, articulaciones o tendones?**
   * SÍ -> **MG30.02 Dolor crónico musculoesquelético primario**:
     * Región lumbar -> **MG30.02 Dolor lumbar crónico primario (ID 1291385632)**.
     * Región cervical -> **MG30.02 Dolor cervical crónico primario (ID 2014134682)**.
     * Región torácica -> **MG30.02 Dolor torácico crónico primario (ID 642165115)**.
     * Una o más extremidades -> **MG30.02 Dolor crónico primario en extremidades (ID 413174579)**.
     * Otra localización -> MG30.02 Dolor crónico MSK primario, otro especificado.
4. **¿Patrón visceral referido sin causa orgánica?** -> **MG30.00 Dolor crónico visceral primario**.
5. **Otras opciones:** MG30.0Y (otro especificado) / MG30.0Z (no especificado).

##### B. Rama MG30.3 — Dolor Crónico Musculoesquelético Secundario
*(Requiere patología MSK o neurológica demostrable + codificar enfermedad subyacente)*
1. **¿Enfermedad inflamatoria sistémica O signos locales de inflamación O marcadores analíticos de inflamación elevados?**
   * SÍ -> **MG30.30 Dolor crónico MSK por inflamación persistente**:
     * Infección confirmada (>= 1 test) -> ID 1288724318.
     * Depósito de cristales confirmado (>= 1 test, ej. ácido úrico) -> ID 1763508894.
     * Enfermedad autoinmune/autoinflamatoria confirmada (>= 1 test) -> ID 2083458732.
     * Otro especificado -> MG30.30.
2. **¿Cambio estructural inferido por exploración clínica o imagen + tumefacción (*swelling*) O alodinia local?**
   * SÍ -> **MG30.31 Dolor crónico MSK asociado a cambios estructurales**:
     * Artrosis (clínica o imagen) -> **MG30.31 Asociado a artrosis (ID 1613844891)**.
     * Espondilosis (radiología o clínica) + restricción de movimiento segmentario espinal O alodinia -> **MG30.31 Asociado a espondilosis (ID 1138151236)**.
     * Historia de lesión MSK -> redirigir a MG30.20 (postraumático).
     * Otros cambios estructurales -> MG30.31 otro especificado.
3. **¿Rasgos clínicos de enfermedad neurológica + alteración biomecánica debida a la enfermedad neurológica que activa nociceptores MSK?**
   * SÍ -> **MG30.32 Dolor crónico MSK debido a enfermedad del sistema nervioso**:
     * Enfermedad de Parkinson -> ID 1793929447.
     * Esclerosis múltiple -> ID 536610020.
     * Enfermedad neurológica periférica (ej. artropatía de Charcot) -> ID 904982940.
4. **Otras (ej. dolor crónico por sobreuso sin encaje previo):** MG30.3Y / MG30.3Z.

##### C. Otras Ramas Secundarias Relevantes en Consulta AP
* **MG30.2 Posquirúrgico / Postraumático:**
  * **MG30.21 Dolor crónico posquirúrgico:** Incluye dolor tras artroplastia (ID 500225460), herniotomía (ID 10263346), histerectomía (ID 1591178195), entre otras. Comprobar siempre criterios de Budapest para SDCR (8D8A.0) si afecta a una extremidad.
  * **MG30.20 Dolor crónico postraumático:** Incluye dolor tras lesión musculoesquelética (ID 1627253733, ej. fractura, lesión muscular/articular) y dolor tras lesión de cabeza/cuello (evaluar ICHD-3/ICOP si cefalea/orofacial). Comprobar SDCR (8D8A.0) o neuropático (MG30.5) si hay lesión nerviosa.
* **MG30.5 Dolor Crónico Neuropático:**
  * **MG30.50 Central:** Asociado a lesión medular (ID 869493945, doble parentesco con MG30.20), esclerosis múltiple (ID 2044099972), post-ictus, etc.
  * **MG30.51 Periférico:** Polineuropatía dolorosa (ID 375159195), neuralgia del trigémino, neuropatías por atrapamiento (síndrome del túnel carpiano, neuroma de Morton, pudendo), post-lesión nerviosa periférica (doble parentesco con MG30.20).
* **MG30.4 Visceral Secundario:** Por inflamación persistente (MG30.42), mecanismos vasculares (MG30.41) o factores mecánicos (MG30.40), desglosados por cavidad (cabeza/cuello, torácica, abdominal, pélvica).
* **MG30.1 Relacionado con el Cáncer:** Dolor oncológico (MG30.10) y dolor post-tratamiento oncológico (MG30.11, quimioterapia sistémica, hormonal, biológicos).
