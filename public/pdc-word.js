/* =====================================================================
   PDC Pro IA – Generador de documentos Word (.docx)
   Usa la librería "docx" (global window.docx)
   ===================================================================== */
(function (root) {
  "use strict";
  const D = () => root.docx;

  const TRIM_TXT = { 1: "PRIMER TRIMESTRE", 2: "SEGUNDO TRIMESTRE", 3: "TERCER TRIMESTRE" };
  const NIVEL_TXT = {
    Inicial: "EDUCACIÓN INICIAL EN FAMILIA COMUNITARIA",
    Primaria: "EDUCACIÓN PRIMARIA COMUNITARIA VOCACIONAL",
    Secundaria: "EDUCACIÓN SECUNDARIA COMUNITARIA PRODUCTIVA",
  };
  const SHADE = "DCE6F2";
  const SHADE2 = "EEF3FA";
  const BORDER = { style: "single", size: 4, color: "7F8FA6" };
  const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER, insideHorizontal: BORDER, insideVertical: BORDER };
  const NOB = { style: "none", size: 0, color: "FFFFFF" };
  const NOBORDERS = { top: NOB, bottom: NOB, left: NOB, right: NOB, insideHorizontal: NOB, insideVertical: NOB };

  const arr = (x) => (Array.isArray(x) ? x : x === undefined || x === null || x === "" ? [] : [x]);
  const txt = (x) => (x === undefined || x === null ? "" : String(x));

  function ctxFor(opts) {
    const fuente = opts.fuente || "Arial";
    const base = opts.tamano || 10; // pt
    return { fuente, base, small: Math.max(8, base - 1) };
  }

  // ---------- bloques de texto ----------
  function P(c, text, o = {}) {
    const d = D();
    return new d.Paragraph({
      alignment: o.align || d.AlignmentType.LEFT,
      spacing: { before: o.before || 0, after: o.after === undefined ? 40 : o.after, line: o.line || 252 },
      indent: o.indent ? { left: o.indent, hanging: o.hanging || 0 } : undefined,
      keepNext: o.keepNext,
      children: [].concat(o.runs || [new d.TextRun({ text: txt(text), bold: !!o.bold, italics: !!o.italics, size: (o.size || c.base) * 2, font: c.fuente, color: o.color, allCaps: !!o.caps })]),
    });
  }
  const R = (c, text, o = {}) => new (D().TextRun)({ text: txt(text), bold: !!o.bold, italics: !!o.italics, size: (o.size || c.base) * 2, font: c.fuente, color: o.color, break: o.br });
  const bullet = (c, t, size) => P(c, "", { indent: 200, hanging: 160, size, runs: [R(c, "• ", { size, bold: true }), R(c, t, { size })] });
  const bullets = (c, list, size) => arr(list).filter(Boolean).map((t) => bullet(c, t, size));
  // Texto libre de celdas: respeta saltos de línea y viñetas "• " o "- "
  function freeText(c, value, size) {
    const out = [];
    const lines = Array.isArray(value) ? value : txt(value).split(/\n+/);
    for (let l of lines) {
      l = txt(l).trim();
      if (!l) continue;
      if (/^[•\-\*·]\s*/.test(l)) out.push(bullet(c, l.replace(/^[•\-\*·]\s*/, ""), size));
      else out.push(P(c, l, { size }));
    }
    return out.length ? out : [P(c, "", { size })];
  }

  function cell(children, o = {}) {
    const d = D();
    return new d.TableCell({
      children: [].concat(children),
      width: o.w ? { size: o.w, type: d.WidthType.DXA } : undefined,
      rowSpan: o.rowSpan,
      columnSpan: o.colSpan,
      shading: o.shade ? { fill: o.shade, type: d.ShadingType.CLEAR, color: "auto" } : undefined,
      verticalAlign: o.vAlign || d.VerticalAlign.TOP,
      margins: { top: 60, bottom: 60, left: 90, right: 90 },
    });
  }
  const headCell = (c, t, w, o = {}) => cell([P(c, t, { bold: true, size: c.small, align: D().AlignmentType.CENTER, after: 0 })], { w, shade: SHADE, vAlign: D().VerticalAlign.CENTER, ...o });

  function table(rows, widths, o = {}) {
    const d = D();
    return new d.Table({
      rows,
      width: { size: widths.reduce((a, b) => a + b, 0), type: d.WidthType.DXA },
      columnWidths: widths,
      borders: o.noBorders ? NOBORDERS : BORDERS,
      layout: d.TableLayoutType.FIXED,
    });
  }
  const sectionTitle = (c, t) => P(c, t, { bold: true, size: c.base + 1, before: 160, after: 80, keepNext: true, color: "1F3864" });

  // ---------- página ----------
  function pageProps(orient) {
    const d = D();
    const land = orient !== "vertical";
    // Tamaño Carta (21,59 x 27,94 cm). La librería intercambia ancho/alto en horizontal.
    return {
      page: {
        size: land ? { width: 12240, height: 15840, orientation: d.PageOrientation.LANDSCAPE } : { width: 12240, height: 15840, orientation: d.PageOrientation.PORTRAIT },
        margin: { top: 850, bottom: 850, left: 850, right: 850, header: 400, footer: 400 },
      },
      usable: (land ? 15840 : 12240) - 1700,
    };
  }

  function headerWithLogos(c, imgs, usable) {
    const d = D();
    if (!imgs || !imgs.length) return undefined;
    const mk = (im, align) => {
      try {
        const bin = typeof atob === "function" ? Uint8Array.from(atob(im.data), (ch) => ch.charCodeAt(0)) : Buffer.from(im.data, "base64");
        const h = 55, ratio = im.w && im.h ? im.w / im.h : 1;
        const w = Math.max(20, Math.min(170, Math.round(h * ratio)));
        return new d.Paragraph({ alignment: align, children: [new d.ImageRun({ type: /jpe?g/.test(im.tipo) ? "jpg" : "png", data: bin, transformation: { width: w, height: h } })] });
      } catch (e) {
        return new d.Paragraph({ children: [] });
      }
    };
    const w3 = Math.round(usable / 3);
    const widths = [w3, usable - 2 * w3, w3];
    return new d.Header({
      children: [table([new d.TableRow({ children: [
        cell([mk(imgs[0], d.AlignmentType.LEFT)], { w: widths[0] }),
        cell([P(c, "")], { w: widths[1] }),
        cell([imgs[1] ? mk(imgs[1], d.AlignmentType.RIGHT) : P(c, "")], { w: widths[2] }),
      ] })], widths, { noBorders: true })],
    });
  }

  function footer(c, leftText, usable) {
    const d = D();
    return new d.Footer({
      children: [
        new d.Paragraph({
          tabStops: [{ type: d.TabStopType.RIGHT, position: usable || 14140 }],
          children: [
            R(c, leftText, { size: 8, color: "6B7280" }),
            new d.TextRun({ children: ["\tPágina ", d.PageNumber.CURRENT, " de ", d.PageNumber.TOTAL_PAGES], size: 16, font: c.fuente, color: "6B7280" }),
          ],
        }),
      ],
    });
  }

  // ---------- datos referenciales ----------
  function valorDato(clave, X) {
    const p = X.perfil || {}, job = X.job;
    const nivelCorto = job.params.nivel;
    const map = {
      unidad_educativa: p.unidad_educativa, distrito: p.distrito, director: p.director, maestro: p.maestro,
      nivel: NIVEL_TXT[nivelCorto] || nivelCorto, anio: `${job.curso} de ${nivelCorto}`, area: job.params.area,
      campo: job.params.campo, trimestre: TRIM_TXT[job.trimestre], mes: X.mesNombre, gestion: p.gestion,
      turno: p.turno, departamento: p.departamento, municipio: p.municipio, carga_horaria: p.carga_horaria,
      fechas: "", psp: X.comun?.psp || job.params.psp,
    };
    return txt(map[clave]);
  }
  function datosTable(c, pares, usable) {
    const d = D();
    const wl = Math.round(usable * 0.17), wv = Math.round(usable * 0.33);
    const widths = [wl, wv, wl, usable - 2 * wl - wv];
    const rows = [];
    for (let i = 0; i < pares.length; i += 2) {
      const a = pares[i], b = pares[i + 1];
      rows.push(new d.TableRow({
        children: [
          cell([P(c, a[0], { bold: true, size: c.small, after: 0 })], { w: widths[0], shade: SHADE2 }),
          cell([P(c, a[1] || " ", { size: c.small, after: 0 })], { w: widths[1] }),
          cell([P(c, b ? b[0] : "", { bold: true, size: c.small, after: 0 })], { w: widths[2], shade: b ? SHADE2 : undefined }),
          cell([P(c, b ? b[1] || " " : "", { size: c.small, after: 0 })], { w: widths[3] }),
        ],
      }));
    }
    return table(rows, widths);
  }

  const pref = (num) => { const n = num.next(); return n ? n + ". " : ""; };
  // ---------- adaptaciones ----------
  function adaptacionesTables(c, X, usable, num, titulos) {
    const d = D();
    const out = [];
    const data = X.data, p = X.job.params;
    const nee = [].concat(p.nee || []).join(", ");
    if (p.ac && arr(data.adaptaciones).length) {
      out.push(sectionTitle(c, `${pref(num)}${(titulos?.ac || "ADAPTACIONES CURRICULARES").toUpperCase()}`));
      if (nee || p.neeDetalle) out.push(P(c, "", { size: c.small, runs: [R(c, "Necesidades educativas consideradas: ", { bold: true, size: c.small }), R(c, [nee, p.neeDetalle].filter(Boolean).join(". "), { size: c.small })] }));
      const w = [0.22, 0.34, 0.22, 0.22].map((f) => Math.round(usable * f));
      w[3] = usable - w[0] - w[1] - w[2];
      const rows = [new d.TableRow({ tableHeader: true, children: ["CONTENIDO", "ESTRATEGIAS METODOLÓGICAS ADAPTADAS", "RECURSOS Y APOYOS", "EVALUACIÓN ADAPTADA"].map((t, i) => headCell(c, t, w[i])) })];
      for (const a of arr(data.adaptaciones)) {
        rows.push(new d.TableRow({
          cantSplit: true,
          children: [
            cell([P(c, a.contenido, { bold: true, size: c.small })], { w: w[0] }),
            cell(bullets(c, a.estrategias, c.small), { w: w[1] }),
            cell(bullets(c, a.recursos, c.small), { w: w[2] }),
            cell(bullets(c, a.evaluacion, c.small), { w: w[3] }),
          ],
        }));
      }
      out.push(table(rows, w));
    }
    if (p.acs && arr(data.adaptaciones_significativas).length) {
      out.push(sectionTitle(c, `${pref(num)}${(titulos?.acs || "ADAPTACIONES CURRICULARES SIGNIFICATIVAS").toUpperCase()}`));
      if (!p.ac && (nee || p.neeDetalle)) out.push(P(c, "", { size: c.small, runs: [R(c, "Necesidades educativas consideradas: ", { bold: true, size: c.small }), R(c, [nee, p.neeDetalle].filter(Boolean).join(". "), { size: c.small })] }));
      const w = [0.18, 0.2, 0.26, 0.16, 0.2].map((f) => Math.round(usable * f));
      w[4] = usable - w[0] - w[1] - w[2] - w[3];
      const rows = [new d.TableRow({ tableHeader: true, children: ["CONTENIDO ADAPTADO", "OBJETIVO ADAPTADO", "ACTIVIDADES", "RECURSOS", "CRITERIOS DE EVALUACIÓN ADAPTADOS"].map((t, i) => headCell(c, t, w[i])) })];
      for (const a of arr(data.adaptaciones_significativas)) {
        rows.push(new d.TableRow({
          cantSplit: true,
          children: [
            cell([P(c, a.contenido_adaptado, { bold: true, size: c.small })], { w: w[0] }),
            cell([P(c, a.objetivo, { size: c.small })], { w: w[1] }),
            cell(bullets(c, a.actividades, c.small), { w: w[2] }),
            cell(bullets(c, a.recursos, c.small), { w: w[3] }),
            cell(bullets(c, a.evaluacion, c.small), { w: w[4] }),
          ],
        }));
      }
      out.push(table(rows, w));
    }
    return out;
  }

  function firmas(c, nombres, usable) {
    const d = D();
    const n = Math.max(1, nombres.length);
    const w = Math.floor(usable / n);
    const widths = Array(n).fill(w);
    return [
      P(c, "", { after: 500 }),
      table([
        new d.TableRow({
          cantSplit: true,
          children: nombres.map((f) => cell([
            P(c, "………………………………………", { align: d.AlignmentType.CENTER, after: 0 }),
            P(c, f.nombre || "", { align: d.AlignmentType.CENTER, after: 0, size: c.small }),
            P(c, f.cargo, { align: d.AlignmentType.CENTER, bold: true, size: c.small }),
          ], { w })),
        }),
      ], widths, { noBorders: true }),
    ];
  }

  const numerador = () => {
    const R = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    let i = 0;
    return { next: () => R[i++] || String(i) };
  };

  // ---------- FORMATO OFICIAL ----------
  function seccionOficial(X, k) {
    const d = D();
    const c = ctxFor({});
    const pp = pageProps("horizontal");
    const usable = pp.usable;
    const { job, data, comun, perfil } = X;
    const p = job.params;
    const num = numerador();
    const ch = [];

    ch.push(P(c, `PLAN DE DESARROLLO CURRICULAR N° ${k}`, { bold: true, size: 14, align: d.AlignmentType.CENTER, after: 20 }));
    ch.push(P(c, NIVEL_TXT[p.nivel] || p.nivel.toUpperCase(), { bold: true, size: 11, align: d.AlignmentType.CENTER, after: 20, color: "1F3864" }));
    ch.push(P(c, `${TRIM_TXT[job.trimestre]} – MES: ${txt(X.mesNombre).toUpperCase()}`, { size: 10, align: d.AlignmentType.CENTER, after: 80 }));

    ch.push(sectionTitle(c, `${num.next()}. DATOS REFERENCIALES`));
    ch.push(datosTable(c, [
      ["Distrito Educativo:", perfil.distrito],
      ["Unidad Educativa:", perfil.unidad_educativa],
      ["Nivel:", NIVEL_TXT[p.nivel] || p.nivel],
      ["Año de escolaridad:", `${job.curso} de ${p.nivel}`],
      ["Campo de saberes y conocimientos:", p.campo],
      ["Área de saberes y conocimientos:", p.area],
      ["Trimestre:", TRIM_TXT[job.trimestre]],
      ["Mes:", X.mesNombre],
      ["Carga horaria:", perfil.carga_horaria],
      ["Gestión:", perfil.gestion],
      ["Director(a):", perfil.director],
      ["Maestro(a):", perfil.maestro],
    ], usable));

    ch.push(sectionTitle(c, `${num.next()}. PROYECTO SOCIOPRODUCTIVO (PSP)`));
    ch.push(P(c, comun?.psp || p.psp || ""));
    ch.push(sectionTitle(c, `${num.next()}. PERFIL DE SALIDA DEL AÑO DE ESCOLARIDAD`));
    ch.push(P(c, comun?.perfil_salida || ""));

    ch.push(sectionTitle(c, `${num.next()}. DESARROLLO CURRICULAR`));
    const w = [0.15, 0.18, 0.32, 0.12, 0.08, 0.15].map((f) => Math.round(usable * f));
    w[5] = usable - w.slice(0, 5).reduce((a, b) => a + b, 0);
    const head = new d.TableRow({
      tableHeader: true,
      children: ["OBJETIVO DE APRENDIZAJE", "CONTENIDOS", "MOMENTOS DEL PROCESO FORMATIVO\n(Práctica – Teoría – Valoración – Producción)", "RECURSOS / MATERIALES", "PERIODOS", "CRITERIOS DE EVALUACIÓN"].map((t, i) =>
        cell(t.split("\n").map((s, j) => P(c, s, { bold: j === 0, size: j === 0 ? c.small : 7, align: d.AlignmentType.CENTER, after: 0 })), { w: w[i], shade: SHADE, vAlign: d.VerticalAlign.CENTER })
      ),
    });
    const semanas = arr(data.semanas);
    const crit = data.criterios || {};
    const critCell = [];
    for (const [lab, key] of [["SER", "ser"], ["SABER", "saber"], ["HACER", "hacer"], ["DECIDIR", "decidir"]]) {
      if (!arr(crit[key]).length) continue;
      critCell.push(P(c, lab + ":", { bold: true, size: c.small, before: 40 }));
      critCell.push(...bullets(c, crit[key], c.small));
    }
    const rows = [head];
    semanas.forEach((s, i) => {
      const contenido = [P(c, `SEMANA ${i + 1}`, { bold: true, size: 8, color: "1F3864" }), P(c, s.contenido, { bold: true, size: c.small }), ...bullets(c, s.subcontenidos, c.small)];
      const mom = [];
      for (const [lab, key] of [["Práctica", "practica"], ["Teoría", "teoria"], ["Valoración", "valoracion"], ["Producción", "produccion"]]) {
        if (!arr(s[key]).length) continue;
        mom.push(P(c, lab, { bold: true, italics: true, size: c.small, before: 30 }));
        mom.push(...bullets(c, s[key], c.small));
      }
      const children = [];
      if (i === 0) children.push(cell([P(c, data.objetivo, { size: c.small })], { w: w[0], rowSpan: semanas.length }));
      children.push(cell(contenido, { w: w[1] }));
      children.push(cell(mom.length ? mom : [P(c, "")], { w: w[2] }));
      children.push(cell(bullets(c, s.recursos, c.small).concat(arr(s.recursos).length ? [] : [P(c, "")]), { w: w[3] }));
      children.push(cell([P(c, s.periodos, { size: c.small, align: d.AlignmentType.CENTER })], { w: w[4] }));
      if (i === 0) children.push(cell(critCell.length ? critCell : [P(c, "")], { w: w[5], rowSpan: semanas.length }));
      rows.push(new d.TableRow({ children }));
    });
    if (!semanas.length) rows.push(new d.TableRow({ children: w.map((x) => cell([P(c, "")], { w: x })) }));
    ch.push(table(rows, w));

    ch.push(P(c, "", { before: 120, runs: [R(c, "PRODUCTO: ", { bold: true }), R(c, data.producto)] }));
    if (arr(data.bibliografia).length) {
      ch.push(P(c, "BIBLIOGRAFÍA:", { bold: true, before: 80 }));
      ch.push(...bullets(c, data.bibliografia, c.small));
    }

    ch.push(...adaptacionesTables(c, X, usable, num));
    ch.push(...firmas(c, [{ cargo: "Maestro(a)", nombre: perfil.maestro }, { cargo: "Director(a)", nombre: perfil.director }], usable));

    return {
      properties: { page: pp.page },
      footers: { default: footer(c, `PDC – ${p.area} – ${job.curso} de ${p.nivel} – ${TRIM_TXT[job.trimestre]} – ${X.mesNombre}`, usable) },
      children: ch,
    };
  }

  // ---------- FORMATO PERSONALIZADO ----------
  function seccionPersonalizada(X, k) {
    const d = D();
    const f = X.job.formato.schema || {};
    const est = X.job.formato.estilo || {};
    const c = ctxFor({ fuente: est.fuente, tamano: est.tamano && est.tamano >= 8 && est.tamano <= 12 ? est.tamano : 10 });
    const orient = est.orientacion || f.orientacion || "horizontal";
    const pp = pageProps(orient === "vertical" ? "vertical" : "horizontal");
    const usable = pp.usable;
    const { job, data, perfil } = X;
    const p = job.params;
    const num = numerador();
    const ch = [];

    ch.push(P(c, `${txt(f.titulo || "PLAN DE DESARROLLO CURRICULAR").toUpperCase()}${/N[°º]/.test(f.titulo || "") ? "" : " N° " + k}`, { bold: true, size: c.base + 4, align: d.AlignmentType.CENTER, after: 20 }));
    if (f.subtitulo) ch.push(P(c, f.subtitulo, { bold: true, size: c.base + 1, align: d.AlignmentType.CENTER, after: 20 }));
    ch.push(P(c, `${TRIM_TXT[job.trimestre]} – MES: ${txt(X.mesNombre).toUpperCase()}`, { size: c.base, align: d.AlignmentType.CENTER, after: 80 }));

    const pares = (f.datos || []).map((x) => [x.etiqueta.replace(/:?\s*$/, ":"), x.clave === "otro" ? txt((data.datos_extra || {})[x.etiqueta]) : valorDato(x.clave, X)]);
    if (pares.length) {
      ch.push(sectionTitle(c, "DATOS REFERENCIALES"));
      ch.push(datosTable(c, pares, usable));
    }

    for (const b of f.bloques || []) {
      const val = (data.bloques || {})[b.id];
      ch.push(sectionTitle(c, txt(b.titulo).toUpperCase()));
      if (b.tipo === "tabla") {
        const cols = b.columnas && b.columnas.length ? b.columnas : [{ id: "c1", titulo: b.titulo }];
        const widths = cols.map(() => Math.floor(usable / cols.length));
        widths[widths.length - 1] = usable - widths.slice(0, -1).reduce((a, x) => a + x, 0);
        const rows = [new d.TableRow({ tableHeader: true, children: cols.map((col, i) => headCell(c, txt(col.titulo).toUpperCase(), widths[i])) })];
        const filas = arr(val).length ? arr(val) : [{}];
        for (const fila of filas) {
          rows.push(new d.TableRow({ children: cols.map((col, i) => cell(freeText(c, typeof fila === "object" ? fila[col.id] ?? fila[col.titulo] : fila, c.small), { w: widths[i] })) }));
        }
        ch.push(table(rows, widths));
      } else if (b.tipo === "lista") {
        ch.push(...(arr(val).length ? bullets(c, val) : [P(c, "")]));
      } else {
        ch.push(...freeText(c, Array.isArray(val) ? val.join("\n") : val));
      }
    }

    ch.push(...adaptacionesTables(c, X, usable, { next: () => "" }, f.titulos_adaptaciones).map((x) => x));
    const fs = (f.firmas && f.firmas.length ? f.firmas : ["Maestro(a)", "Director(a)"]).map((cargo) => ({ cargo, nombre: /maestr|docente|profesor/i.test(cargo) ? perfil.maestro : /direct/i.test(cargo) ? perfil.director : "" }));
    ch.push(...firmas(c, fs, usable));

    return {
      properties: { page: pp.page },
      headers: Array.isArray(est.imagenes) && est.imagenes.length ? { default: headerWithLogos(c, est.imagenes, usable) } : undefined,
      footers: { default: footer(c, `PDC – ${p.area} – ${job.curso} de ${p.nivel} – ${TRIM_TXT[job.trimestre]} – ${X.mesNombre}`, usable) },
      children: ch,
    };
  }

  /**
   * Construye el documento Word de un PDC trimestral (3 planes mensuales).
   * @param {object} job   trabajo devuelto por la API (con meses[])
   * @param {object} opts  { perfil, meses: {1:[...],2:[...],3:[...]}, numeroInicial }
   */
  function build(job, opts) {
    const d = D();
    const perfil = { ...(opts.perfil || {}), ...(job.params.datos || {}) };
    const mesesTri = (opts.meses || {})[job.trimestre] || ["Mes 1", "Mes 2", "Mes 3"];
    const inicio = opts.numeroInicial || (job.trimestre - 1) * 3 + 1;
    const sections = [];
    job.meses.forEach((data, i) => {
      if (!data) return;
      const X = { job, data, comun: job.comun || {}, perfil, mesNombre: mesesTri[i] };
      if (i === 0 && job.comun && !X.comun.psp) X.comun.psp = data.psp;
      sections.push(job.formato && job.formato.tipo === "personalizado" ? seccionPersonalizada(X, inicio + i) : seccionOficial(X, inicio + i));
    });
    const est = (job.formato && job.formato.estilo) || {};
    return new d.Document({
      creator: perfil.maestro || "PDC Pro IA",
      title: `PDC ${job.params.area} ${job.curso} T${job.trimestre}`,
      styles: { default: { document: { run: { font: est.fuente || "Arial", size: 20 } } } },
      sections,
    });
  }

  function fileName(job) {
    const clean = (s) => txt(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]+/g, " ").trim().replace(/\s+/g, "_");
    return `PDC_${clean(job.params.area)}_${clean(job.curso)}_${clean(job.params.nivel)}_T${job.trimestre}.docx`;
  }

  root.PDCWord = { build, fileName };
})(typeof window !== "undefined" ? window : globalThis);
