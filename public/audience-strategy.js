export const TARRITO_SEGMENTS = [
  {
    id: 'tr-no-compradores', name: 'No compradores', front: 'Penetración', icon: 'users',
    goal: 'Captar nuevos hogares', verb: 'Descubrir',
    audience: 'Potenciales compradores adultos que todavía no eligen Tarrito Rojo para su hogar.',
    task: 'Dar a conocer el producto, explicar su lugar en la rutina y resolver barreras de primera compra.',
    message: 'Conoce Tarrito Rojo y encuentra una presentación para tu hogar.',
    creative: 'Presentación del producto, preparación y composición aprobada. Demostraciones claras con una invitación a conocer dónde comprar.',
    formats: ['Video de presentación', 'Demostración de preparación', 'Producto y punto de compra'],
    activation: 'Prospección en Meta, TikTok y YouTube con contenidos de categoría, vida familiar y rutinas. Excluir compradores identificados cuando la plataforma lo permita.',
    evidence: 'La afinidad orienta la prospección; no demuestra que alguien nunca haya comprado. Identificar nuevos compradores requiere información de compra o investigación de hogares.',
    mediaKpi: 'Alcance, cobertura, visualización y visitas a información del producto.',
    businessKpi: 'Nuevos hogares compradores y penetración de marca, con panel o datos de compra comparables.',
    search: 'captación nuevos hogares descubrimiento prueba primera compra familia categoría'
  },
  {
    id: 'tr-abandonadores', name: 'Abandonadores', front: 'Penetración', icon: 'reset',
    goal: 'Recuperar hogares', verb: 'Volver',
    audience: 'Hogares que compraron Tarrito Rojo y dejaron de hacerlo dentro de una ventana de recompra definida para la marca.',
    task: 'Entender las razones de abandono y recuperar la relevancia del producto en la rutina del hogar.',
    message: 'Reencuéntrate con Tarrito Rojo en los momentos de tu hogar.',
    creative: 'Piezas de reencuentro con la marca, recordación de usos y respuesta a barreras de compra sustentadas en investigación.',
    formats: ['Video de reencuentro', 'Recordación de uso', 'Disponibilidad y presentaciones'],
    activation: 'Reactivación con bases de compra autorizadas, donde estén disponibles. Definir la ventana de abandono según el ciclo de recompra y excluir compradores recientes.',
    evidence: 'El abandono se establece con historial de compra. Una visita al sitio o la interacción con un anuncio no permite clasificar a una persona como abandonadora.',
    mediaKpi: 'Cobertura de la base identificada, frecuencia, respuesta al mensaje y visitas a puntos de compra.',
    businessKpi: 'Hogares reactivados y tasa de recuperación, cuando exista seguimiento de compra.',
    search: 'recuperación reactivación regreso volver compra histórica abandono'
  },
  {
    id: 'tr-compradores-actuales', name: 'Compradores actuales', front: 'Consumo', icon: 'home',
    goal: 'Reforzar constancia y recompra', verb: 'Mantener',
    audience: 'Hogares con compra reciente de Tarrito Rojo, identificados mediante datos de compra disponibles.',
    task: 'Sostener el hábito, reforzar ocasiones de uso pertinentes y acompañar la reposición del producto.',
    message: 'Tarrito Rojo, presente en los hábitos de tu hogar.',
    creative: 'Rutinas y preparación conforme a la etiqueta, momentos de uso y recordatorios de reposición. Mensajes de continuidad para quienes ya conocen la marca.',
    formats: ['Rutinas y preparación', 'Momentos de uso', 'Recordatorios de reposición'],
    activation: 'Públicos de compradores recientes, cuando exista una base autorizada, con secuencias de hábito y reposición en los medios donde puedan activarse. Ajustar la presión al ciclo de compra.',
    evidence: 'Los compradores se identifican con evidencia de compra. Las audiencias de interacción sirven para consideración, pero no equivalen a compradores actuales.',
    mediaKpi: 'Cobertura de compradores identificados, frecuencia publicitaria y respuesta a contenidos de hábito.',
    businessKpi: 'Recompra, frecuencia de compra y unidades por hogar comprador, con datos de venta o panel.',
    search: 'consumo hábito constancia recompra reposición retención actuales compradores'
  }
];

export function filterTarritoSegments(query = '', front = 'all') {
  const clean = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const term = clean(query);
  return TARRITO_SEGMENTS.filter(segment => (front === 'all' || segment.front === front)
    && (!term || clean(Object.values(segment).flat().join(' ')).includes(term)));
}

export function tarritoStrategy(icon) {
  const segmentLink = segment => `<button class="strategy-segment-link" data-segment="${segment.id}">
    <span class="strategy-icon">${icon(segment.icon)}</span><span><b>${segment.name}</b><small>${segment.goal}</small></span>${icon('chevron')}
  </button>`;
  return `<section class="audience-strategy" aria-labelledby="audienceStrategyTitle">
    <div class="strategy-heading"><div><span class="eyebrow">ESTRATEGIA DE CRECIMIENTO</span><h2 id="audienceStrategyTitle">Penetración y consumo.</h2></div><span class="strategy-caption">Distribución estratégica · Tarrito Rojo</span></div>
    <div class="strategy-fronts">
      <article class="strategy-front penetration"><div class="strategy-front-heading"><div><span class="eyebrow">CAPTAR + RECUPERAR</span><h3>Penetración</h3></div><strong>60<span>%</span></strong></div><p>Ampliar la base de hogares que compran la marca.</p><div class="strategy-segment-list">${TARRITO_SEGMENTS.slice(0, 2).map(segmentLink).join('')}</div></article>
      <article class="strategy-front consumption"><div class="strategy-front-heading"><div><span class="eyebrow">DESARROLLAR EL HÁBITO</span><h3>Consumo</h3></div><strong>40<span>%</span></strong></div><p>Reforzar la constancia y la recompra en hogares compradores.</p><div class="strategy-segment-list">${segmentLink(TARRITO_SEGMENTS[2])}</div><div class="strategy-consumption-note">Momentos de uso · Rutina · Reposición</div></article>
    </div>
    <div class="strategy-takeaway">${icon('check')}<p><b>Tres audiencias, un objetivo de crecimiento:</b> captar nuevos hogares, recuperar abandonadores y desarrollar consumo en compradores actuales.</p></div>
  </section>`;
}

export function tarritoSegmentCards(segments, icon) {
  if (!segments.length) return `<div class="empty-state"><h2>No encontramos ese segmento.</h2><p>Prueba otro término o selecciona todos los frentes.</p><button class="btn secondary" data-action="clear-audiences">Ver todos los segmentos</button></div>`;
  return segments.map(segment => `<article class="business-segment ${segment.front === 'Consumo' ? 'consumption' : 'penetration'}">
    <div class="business-segment-top"><span class="strategy-icon">${icon(segment.icon)}</span><span class="strategy-front-tag">${segment.front}</span></div>
    <span class="eyebrow">${segment.verb.toUpperCase()}</span><h2>${segment.name}</h2><p class="business-segment-goal">${segment.goal}</p>
    <div class="business-segment-copy"><h3>A quién hablamos</h3><p>${segment.audience}</p><h3>Trabajo de la comunicación</h3><p>${segment.task}</p><h3>Mensaje y piezas</h3><p>${segment.creative}</p></div>
    <div class="business-segment-formats">${segment.formats.map(format => `<span>${format}</span>`).join('')}</div>
    <button class="btn secondary" data-segment="${segment.id}" aria-label="Ver activación de ${segment.name}">Ver activación ${icon('chevron')}</button>
  </article>`).join('');
}

export function tarritoActivation() {
  return `<section class="panel segment-activation"><div class="panel-head"><div><span class="eyebrow">DE LA AUDIENCIA A LA PIEZA</span><h2>Un mensaje para cada relación con la marca.</h2></div></div>
    <div class="table-wrap"><table class="data-table segment-activation-table"><caption class="sr-only">Activación de los tres segmentos de Tarrito Rojo</caption><thead><tr><th>Segmento</th><th>Mensaje orientador</th><th>Activación</th><th>Resultado de negocio</th></tr></thead><tbody>${TARRITO_SEGMENTS.map(segment => `<tr><td><strong>${segment.name}</strong><small>${segment.front}</small></td><td>${segment.message}</td><td>${segment.activation}</td><td>${segment.businessKpi}</td></tr>`).join('')}</tbody></table></div>
    <p class="table-note">La identificación de compradores y abandonadores depende de datos de compra y ventanas acordadas. El alcance y la frecuencia publicitaria describen la entrega de medios; la penetración, el consumo y la recompra requieren medición de hogares o ventas.</p>
  </section>`;
}

export function tarritoSegmentDetail(segment) {
  return `<div class="dialog-heading"><span class="eyebrow">TARRITO ROJO / ${segment.front.toUpperCase()}</span><h2 id="dialogTitle">${segment.name}</h2><p>${segment.goal}</p></div><div class="dialog-quote">${segment.message}</div>
    <div class="detail-grid"><section><h3>A quién hablamos</h3><p>${segment.audience}</p></section><section><h3>Objetivo de comunicación</h3><p>${segment.task}</p></section><section class="detail-full"><h3>Mensaje y piezas</h3><p>${segment.creative}</p><div class="chips" style="margin-top:12px">${segment.formats.map(format => `<span class="tag neutral">${format}</span>`).join('')}</div></section><section class="detail-full"><h3>Activación en medios</h3><p>${segment.activation}</p></section><section><h3>Indicadores de medios</h3><p>${segment.mediaKpi}</p></section><section><h3>Resultado de negocio</h3><p>${segment.businessKpi}</p></section></div><div class="detail-callout"><b>Identificación de la audiencia.</b> ${segment.evidence}</div>`;
}

export function tarritoAudienceRows(segments) {
  return [['JGB Audience Lab', 'Tarrito Rojo', 'Estrategia de audiencias'],
    ['Frente', 'Distribución estratégica', 'Audiencias'],
    ['Penetración', '60% compartido entre ambos segmentos', 'No compradores | Abandonadores'],
    ['Consumo', '40%', 'Compradores actuales'], [],
    ['Segmento', 'Frente', 'Objetivo', 'Audiencia', 'Trabajo de comunicación', 'Mensaje', 'Piezas', 'Activación', 'Indicadores de medios', 'Resultado de negocio', 'Identificación'],
    ...segments.map(segment => [segment.name, segment.front, segment.goal, segment.audience, segment.task, segment.message, segment.formats.join(' | '), segment.activation, segment.mediaKpi, segment.businessKpi, segment.evidence])];
}
