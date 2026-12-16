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
  // Normaliza datos de adaptaciones (formato nuevo y PDC antiguos)
  function acLista(data) {
    return arr(data.adaptaciones).map((a) => (typeof a === "string" ? a : arr(a.estrategias).join(" ") || txt(a.contenido))).filter(Boolean);
  }
  function acsFilas(data) {
    return arr(data.adaptaciones_significativas).map((a) => ({
      contenido: a.contenido || a.contenido_adaptado || "",
      discapacidad: txt(a.discapacidad || "").toUpperCase(),
      adaptacion: a.adaptacion || arr(a.actividades).join(" ") || a.objetivo || "",
      ser: arr(a.ser).join(" "), saber: arr(a.saber).join(" "), hacer: arr(a.hacer || a.evaluacion).join(" "),
    }));
  }
  // Tabla de adaptaciones curriculares significativas con el estilo del formato oficial
  function tablaACS(c, data, widths) {
    const d = D();
    const total = widths.reduce((a, b) => a + b, 0);
    const B = { style: d.BorderStyle.DASH_SMALL_GAP, size: 4, color: "D0CECE" };
    const borders = { top: B, bottom: B, left: B, right: B, insideHorizontal: B, insideVertical: B };
    const hc = (t, w, span) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA }, columnSpan: span, shading: { fill: "FFF2CC", type: d.ShadingType.CLEAR, color: "auto" }, verticalAlign: d.VerticalAlign.CENTER, margins: { left: 108, right: 108, top: 20, bottom: 20 }, children: [P(c, t, { bold: true, align: d.AlignmentType.CENTER, after: 0, line: 240 })] });
    const bc = (t, w) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA }, margins: { left: 108, right: 108, top: 20, bottom: 20 }, children: [P(c, t, { align: d.AlignmentType.JUSTIFIED, after: 0, line: 240 })] });
    const rows = [
      new d.TableRow({ tableHeader: true, children: [hc("ADAPTACIONES CURRICULARES SIGNIFICATIVAS", total, 6)] }),
      new d.TableRow({ tableHeader: true, children: ["CONTENIDO", "DISCAPACIDAD", "ADAPTACION", "SER", "SABER", "HACER"].map((t, i) => hc(t, widths[i])) }),
      ...acsFilas(data).map((r) => new d.TableRow({ cantSplit: true, children: [r.contenido, r.discapacidad, r.adaptacion, r.ser, r.saber, r.hacer].map((t, i) => bc(t, widths[i])) })),
    ];
    return new d.Table({ rows, width: { size: total, type: d.WidthType.DXA }, columnWidths: widths, borders, layout: d.TableLayoutType.FIXED });
  }
  // Adaptaciones para formatos propios (mismo estilo que el oficial)
  function adaptacionesTables(c, X, usable, num, titulos) {
    const d = D();
    const out = [];
    const data = X.data, p = X.job.params;
    if (p.ac && acLista(data).length) {
      out.push(sectionTitle(c, (titulos?.ac || "ADAPTACIONES CURRICULARES").toUpperCase() + ":"));
      for (const t of acLista(data)) out.push(new d.Paragraph({ numbering: { reference: "vineta-ac", level: 0 }, alignment: d.AlignmentType.JUSTIFIED, spacing: { after: 60 }, children: [R(c, t)] }));
    }
    if (p.acs && acsFilas(data).length) {
      out.push(P(c, "", { after: 120 }));
      const f = [0.16, 0.157, 0.212, 0.17, 0.139, 0.162];
      const w = f.map((x) => Math.round(usable * x));
      w[5] = usable - w.slice(0, 5).reduce((a, b) => a + b, 0);
      out.push(tablaACS(c, data, w));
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

  // ---------- FORMATO OFICIAL (réplica del formato del Ministerio) ----------
  const OF = {
    fuente: "Century Gothic",
    // Carta horizontal; márgenes: sup. 2 cm, der. 2 cm, inf. 2 cm, izq. 3 cm
    page: (d) => ({ size: { width: 12240, height: 15840, orientation: d.PageOrientation.LANDSCAPE }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1701, header: 709, footer: 709 } }),
    usable: 15840 - 1134 - 1701, // 13005
    datos: [2214, 3878, 2409, 4494],
    desarrollo: [1714, 1872, 3532, 1827, 894, 3156],
    acs: [2083, 2039, 2759, 2209, 1809, 2096],
  };
  const ORD = { "1ro": "PRIMERO", "2do": "SEGUNDO", "3ro": "TERCERO", "4to": "CUARTO", "5to": "QUINTO", "6to": "SEXTO", "1ra sección": "PRIMERA SECCIÓN", "2da sección": "SEGUNDA SECCIÓN" };
  const NIVEL_OF = { Secundaria: "SECUNDARIA COMUNITARIA PRODUCTIVA", Primaria: "PRIMARIA COMUNITARIA VOCACIONAL", Inicial: "INICIAL EN FAMILIA COMUNITARIA" };
  const anioTexto = (curso, nivel) => {
    const o = ORD[curso] || txt(curso).toUpperCase();
    return nivel === "Inicial" ? o : `${o} DE ${txt(nivel).toUpperCase()}`;
  };
  const actTxt = (x) => arr(x).join(" ").trim();

  function bloqueOficial(X, k, opts) {
    const d = D();
    const c = { fuente: OF.fuente, base: 10, small: 10 };
    const { job, data, perfil } = X;
    const p = job.params;
    const J = d.AlignmentType.JUSTIFIED, C = d.AlignmentType.CENTER;
    const ch = [];
    const pp = (text, o = {}) => P(c, text, { line: 240, after: 0, ...o });
    const ptitle = (text, first) => new d.Paragraph({ alignment: C, spacing: { line: 240, after: 120 }, pageBreakBefore: !!first, children: [R(c, text, { bold: true })] });

    ch.push(ptitle(`PLAN DE DESARROLLO CURRICULAR DE NIVEL ${NIVEL_OF[p.nivel] || txt(p.nivel).toUpperCase()}`, k > 1 && opts.saltoPagina));
    ch.push(ptitle(`PLAN DE DESARROLLO CURRICULAR N°${k}`));
    ch.push(pp("DATOS REFERENCIALES:", { bold: true, align: J, after: 120 }));

    // ----- Tabla de datos referenciales
    const BD = { style: d.BorderStyle.DASH_SMALL_GAP, size: 4, color: "AEAAAA" };
    const lab = (t, w) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA }, shading: { fill: "F2F2F2", type: d.ShadingType.CLEAR, color: "auto" }, verticalAlign: d.VerticalAlign.CENTER, children: [pp(t, { bold: true })] });
    const val = (t, w, span, bold) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA }, columnSpan: span, verticalAlign: d.VerticalAlign.CENTER, children: [pp(t || "", { bold: !!bold })] });
    const W = OF.datos, W3 = W[1] + W[2] + W[3];
    const fila2 = (l1, v1, l2, v2, b2) => new d.TableRow({ children: [lab(l1, W[0]), val(v1, W[1]), lab(l2, W[2]), val(v2, W[3], undefined, b2)] });
    const fila1 = (l, v, b) => new d.TableRow({ children: [lab(l, W[0]), val(v, W3, 3, b)] });
    ch.push(new d.Table({
      width: { size: OF.usable - 10, type: d.WidthType.DXA }, columnWidths: W, layout: d.TableLayoutType.FIXED,
      borders: { top: BD, bottom: BD, left: BD, right: BD, insideHorizontal: BD, insideVertical: BD },
      rows: [
        fila2("Distrito Educativo:", perfil.distrito, "Unidad Educativa:", perfil.unidad_educativa),
        fila2("Nivel:", NIVEL_OF[p.nivel] || p.nivel, "Año de Escolaridad:", anioTexto(job.curso, p.nivel), true),
        fila1("Maestra/o:", perfil.maestro),
        fila1("Director/a:", perfil.director),
        fila1("Área:", txt(p.area).toUpperCase()),
        fila1("Trimestre:", TRIM_TXT[job.trimestre], true),
        fila1("Tiempo:", X.tiempo),
      ],
    }));
    ch.push(pp("", { after: 0 }));
    ch.push(pp("DESARROLLO:", { bold: true, align: J, after: 120 }));
    ch.push(pp("OBJETIVO HOLISTICO DE NIVEL:", { bold: true, align: J, after: 60 }));
    ch.push(pp(X.objetivoNivel, { align: J, after: 160 }));

    // ----- Tabla de desarrollo
    const BP = { style: d.BorderStyle.DOTTED, size: 4, color: "000000" };
    const WD = OF.desarrollo;
    const cellD = (children, w, o = {}) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA }, rowSpan: o.rowSpan, columnSpan: o.colSpan, shading: o.shade ? { fill: o.shade, type: d.ShadingType.CLEAR, color: "auto" } : undefined, verticalAlign: o.vAlign || d.VerticalAlign.TOP, children: [].concat(children) });
    const vine = (t, ref) => new d.Paragraph({ numbering: { reference: ref, level: 0 }, alignment: J, spacing: { line: 240, after: 0 }, children: [R(c, t)] });
    const blank = () => pp("");
    const semanas = arr(data.semanas);
    const acs = p.ac ? acLista(data) : [];
    const span = semanas.length + (acs.length ? 1 : 0);
    const head = new d.TableRow({
      tableHeader: true,
      children: ["Objetivo de Aprendizaje", "Contenidos", "Momentos del proceso de aprendizaje", "Recursos", "Periodos", "Criterios de Evaluación"].map((t, i) => cellD([pp(t, { bold: true, align: C })], WD[i], { shade: "F2F2F2", vAlign: d.VerticalAlign.CENTER })),
    });
    const crit = data.criterios || {};
    const critP = [];
    [["SER:", "ser"], ["SABER:", "saber"], ["HACER:", "hacer"], ["DECIDIR:", "decidir"]].forEach(([l, key]) => {
      const list = arr(crit[key]);
      if (!list.length) return;
      if (critP.length) critP.push(blank());
      critP.push(pp(l, { bold: true, align: J }));
      list.forEach((t) => { critP.push(blank()); critP.push(vine(t, "flecha")); });
    });
    const periodos = perfil.carga_horaria ? perfil.carga_horaria : "según carga horaria";
    const rows = [head];
    semanas.forEach((s, i) => {
      const contenidos = arr(s.contenidos).length ? arr(s.contenidos) : [s.contenido, ...arr(s.subcontenidos)].filter(Boolean);
      const contP = [];
      contenidos.forEach((t, j) => { if (j) contP.push(blank()); contP.push(pp(t, { runs: [R(c, t, { bold: true, italics: true })], align: J })); });
      const momP = [pp(`SEMANA ${i + 1}:`, { bold: true, align: J })];
      [["practica", "Práctica"], ["teoria", "Teoría"], ["produccion", "Producción"], ["valoracion", "Valoración"]].forEach(([key, lab2]) => {
        const t = actTxt(s[key]);
        if (!t) return;
        momP.push(pp("", { runs: [R(c, t.replace(/\s*\((Práctica|Teoría|Producción|Valoración)\)\.?$/i, "") + " "), R(c, `(${lab2})`, { bold: true })], align: J }));
        momP.push(blank());
      });
      if (momP.length > 1) momP.pop();
      const recP = [];
      arr(s.recursos).forEach((t, j) => { if (j) recP.push(blank()); recP.push(vine(t, "vineta")); });
      const children = [];
      if (i === 0) children.push(cellD([pp(data.objetivo, { align: J })], WD[0], { rowSpan: span }));
      children.push(cellD(contP.length ? contP : [blank()], WD[1]));
      children.push(cellD(momP, WD[2]));
      children.push(cellD(recP.length ? recP : [blank()], WD[3]));
      children.push(cellD([pp(periodos, { align: J })], WD[4]));
      if (i === 0) children.push(cellD(critP.length ? critP : [blank()], WD[5], { rowSpan: span }));
      rows.push(new d.TableRow({ children }));
    });
    if (acs.length) {
      const acP = [pp("ADAPTACIONES CURRICULARES:", { bold: true, align: J })];
      acs.forEach((t, j) => { if (j) acP.push(blank()); acP.push(vine(t, "vineta-ac")); });
      rows.push(new d.TableRow({ children: [cellD(acP, WD[1] + WD[2] + WD[3] + WD[4], { colSpan: 4 })] }));
    }
    ch.push(new d.Table({
      width: { size: OF.usable - 10, type: d.WidthType.DXA }, columnWidths: WD, layout: d.TableLayoutType.FIXED,
      borders: { top: BP, bottom: BP, left: BP, right: BP, insideHorizontal: BP, insideVertical: BP },
      rows,
    }));

    // ----- Adaptaciones curriculares significativas
    if (p.acs && acsFilas(data).length) {
      ch.push(pp("", { after: 0 }));
      ch.push(tablaACS(c, data, OF.acs));
    }
    return ch;
  }

  function documentoOficial(job, opts, perfil, mesesTri, inicio) {
    const d = D();
    const c = { fuente: OF.fuente, base: 10 };
    const children = [];
    const tiempos = (opts.tiempos || {})[job.trimestre] || [];
    const objNivel = (opts.objetivosNivel || {})[job.params.nivel] || (job.comun && job.comun.objetivo_nivel) || "";
    let n = 0;
    job.meses.forEach((data, i) => {
      if (!data) return;
      const tiempo = ((job.params.tiempos || {})[`${job.trimestre}|${i}`] || tiempos[i] || mesesTri[i] || "").trim();
      const X = { job, data, comun: job.comun || {}, perfil, mesNombre: mesesTri[i], tiempo, objetivoNivel: objNivel || data.objetivo_nivel || "" };
      children.push(...bloqueOficial(X, inicio + i, { saltoPagina: n > 0 }));
      n++;
    });
    // Firmas al final, como en el formato oficial
    children.push(P(c, "", { after: 0 }), P(c, "", { after: 0 }), P(c, "", { after: 0 }));
    children.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { after: 0 }, children: [R(c, "_____________________\t\t\t_____________________", { bold: true })] }));
    children.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { after: 0 }, children: [R(c, "Firma Profesor/a\t\t\t\tFirma Director/a", { bold: true })] }));
    return [{ properties: { page: OF.page(d) }, children }];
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
  function numeracion(d, fuente) {
    const lvl = (text, left, hanging, font) => [{ level: 0, format: d.LevelFormat.BULLET, text, alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left, hanging } }, run: font ? { font } : {} } }];
    return {
      config: [
        { reference: "vineta", levels: lvl("•", 284, 227) },
        { reference: "flecha", levels: lvl("➢", 284, 284, "Segoe UI Symbol") },
        { reference: "vineta-ac", levels: lvl("•", 720, 360) },
      ],
    };
  }

  /**
   * Construye el documento Word de un PDC trimestral (3 planes mensuales).
   * @param {object} job   trabajo devuelto por la API (con meses[])
   * @param {object} opts  { perfil, meses, tiempos, objetivosNivel, numeroInicial }
   */
  function build(job, opts) {
    const d = D();
    const perfil = { ...(opts.perfil || {}), ...(job.params.datos || {}) };
    const mesesTri = (opts.meses || {})[job.trimestre] || ["Mes 1", "Mes 2", "Mes 3"];
    const inicio = opts.numeroInicial || (job.trimestre - 1) * 3 + 1;
    const personalizado = job.formato && job.formato.tipo === "personalizado";
    let sections;
    if (personalizado) {
      sections = [];
      job.meses.forEach((data, i) => {
        if (!data) return;
        const X = { job, data, comun: job.comun || {}, perfil, mesNombre: mesesTri[i] };
        sections.push(seccionPersonalizada(X, inicio + i));
      });
    } else {
      sections = documentoOficial(job, opts, perfil, mesesTri, inicio);
    }
    const est = (job.formato && job.formato.estilo) || {};
    const fuente = personalizado ? est.fuente || "Arial" : OF.fuente;
    return new d.Document({
      creator: perfil.maestro || "PDC Pro IA",
      title: `PDC ${job.params.area} ${job.curso} T${job.trimestre}`,
      styles: { default: { document: { run: { font: fuente, size: 20 } } } },
      numbering: numeracion(d, fuente),
      sections,
    });
  }

  function fileName(job) {
    const clean = (s) => txt(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]+/g, " ").trim().replace(/\s+/g, "_");
    return `PDC_${clean(job.params.area)}_${clean(job.curso)}_${clean(job.params.nivel)}_T${job.trimestre}.docx`;
  }

  root.PDCWord = { build, fileName };
})(typeof window !== "undefined" ? window : globalThis);
