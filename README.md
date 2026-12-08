# JGB Audience Lab

Una sola aplicación con **tres espacios independientes**: Tarrito Rojo, Pads Faciales y Cuidaderm. Cada marca tiene Resumen, Audiencias, Medios y Simulador, con identidad visual y escenarios propios.

La interfaz usa una estética clara inspirada en iOS: superficies de cristal translúcido, navegación flotante, tarjetas con profundidad y un dock inferior en móvil. Incluye alternativas para movimiento reducido, mayor contraste y navegadores sin desenfoque.

![JGB Audience Lab](docs/preview.jpg)

## Presupuesto definido por el usuario

En **Simulación libre**, cada presupuesto inicia **vacío**. El usuario escribe el monto completo en COP; por ejemplo, `27350000` o `27.350.000`. En simulación libre no hay inversión precargada ni reparto entre marcas. Los planes de enero y febrero usan exclusivamente la inversión mensual proporcionada por el cliente, siempre editable. Los resultados permanecen pendientes hasta ingresar un monto válido. Un cero explícito produce resultados en cero.

Cambiar el presupuesto, los días, el universo, el objetivo, la mezcla o los costos de una marca no altera otra. El esquema anterior de presupuestos automáticos no se restaura. Los escenarios se guardan y comparan dentro de su propia marca, hasta seis por marca.

## Plan de enero y febrero de 2027

Los presupuestos mensuales proceden del ajuste comercial del 4 de diciembre de 2026. Los acuerdos del 8 de diciembre incorporan Building Blocks, dos audiencias y vigencia desde el 5 de enero.

| Marca | Enero COP | Febrero COP | BB enero | BB febrero | CPM YouTube | CPM Meta | CPM TikTok |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Tarrito Rojo | 67.245.000 | 67.245.000 | 5.043 | 7.565 | 1.486,75 | 894,90 | 1.004,15 |
| Pads Faciales | 16.611.000 | 16.611.000 | 2.509 | 2.509 | 1.852,50 | 816,05 | 771,40 |
| Cuidaderm | 34.271.000 | 34.271.000 | 2.600 | 2.600 | 1.204,60 | 867,35 | 766,65 |

- Enero: 5–31 de enero de 2027, **27 días**. Febrero: 1–28 de febrero, **28 días**. El plan mensual fija estas vigencias; las duraciones libres se exploran en Simulación libre. La inversión diaria es presupuesto / días activos, con precisión completa y presentación redondeada.
- BB y sell-out anterior se conservan como campos distintos. La equivalencia, brecha y CVR requerido usan BB. La comparación matemática no mide incremento o atribución de ventas.
- Revisión de eficiencia: **CPM −5% y frecuencia por plataforma +1,5 impactos por persona**, para las tres marcas y ambos meses. La referencia anterior de Tarrito (8,28× por audiencia) se conserva como antecedente. La frecuencia agregada se recalcula por separado. YouTube mantiene los mensajes con el Dr. Rojas para ambas audiencias.
- Mix propuesto Meta/TikTok/YouTube: Pads **45/45/10**, Cuidaderm **40/40/20** en ambos meses. Se conserva la inversión mensual. Tarrito mantiene **45/20/35** en enero y **50/20/30** en febrero.
- Pads y Cuidaderm conservan sus bandas previas como referencias por contrastar con la proyección enviada. Los universos no se amplían sin evidencia de plataforma.
- El CPM combinado necesario para igualar el BB se calcula suponiendo un cambio proporcional de todos los CPM y conservando mix, CTR, llegada, CVR y unidades por compra. Es una sensibilidad para negociación, no una tarifa nueva confirmada. La reducción adicional parte del CPM ya ajustado. Se advierte si el alcance requerido, manteniendo la frecuencia agregada actual, supera el universo.
- El CVR inicial de 1% es ilustrativo; sensibilidad de 0,5%, 1% y 2%. Checkout, conversión histórica, medición y Brand Lift quedan por validar cuando se disponga de sus fuentes.
- Solapamiento máximo aceptado: **≤15%**, incluido el 15% exacto. La medición inicia pendiente. Este valor no se descuenta del alcance entre plataformas.
- Materiales: **22 versiones finales por marca y mes**, 11 para cada audiencia (132 en el bimestre para las tres marcas). Cortes y adaptaciones pueden compartir rodaje; no representan 132 producciones.
- Plan bajo `jgb-campaign-2027-v1`, revisión de datos 4. La migración desde revisión 3 reduce los CPM activos 5% una sola vez, incluso los personalizados, y calibra la repetición para que la frecuencia resultante de cada medio suba exactamente 1,5. Conserva presupuestos, tasas, universos y mixes. Las revisiones 1/2 reciben primero la corrección anterior de fechas, CPM Pads y mixes predeterminados. Los escenarios guardados conservan sus snapshots; al cargarlos se aplica la vigencia mensual activa.
- URLs: `#marca/vista/jan`, `#marca/vista/feb`, `#marca/vista/free`.

## Contenido y funciones

- Dos audiencias por marca: **No compradores** y **Compradores actuales**, con creatividad, activación, filtros, detalles y CSV propios.
- Tarrito: penetración 60% (no compradores, incluidos abandonadores fuera de ventana) y consumo 40% (compradores actuales). La asignación estratégica no altera el mix de medios ni acredita tamaños medidos.
- Pads y Cuidaderm agrupan afinidades comunes dentro de los dos segmentos. Las asignaciones y tamaños por audiencia están por validar.
- Los arquetipos del research de keywords se conservan como información creativa, sin presentarlos como públicos adicionales.
- Plan enero–febrero: Meta, TikTok y YouTube. Simulación libre: también conserva Google Search y Display.
- Presupuesto libre en COP, duración, universo editable y objetivos de alcance, tráfico o mezcla balanceada.
- Mezcla de medios ajustable al 100%; solo distribuye la inversión de la marca activa.
- CPM o CPC, CTR, llegada a sesión y repetición editables por canal.
- Escenarios de eficiencia prudente, base y optimista.
- Cobertura, alcance con saturación, impresiones, clics, sesiones, frecuencia y costos derivados.
- Curva acumulada, tabla de resultados, comparación, CSV e impresión.
- Navegación por teclado, filtros de audiencias y adaptación a escritorio y móvil.

## Desarrollo

HTML, CSS y módulos JavaScript sin dependencias de producción. Recursos de producto y fuentes locales.

```bash
npm run dev
npm test
npm run build
```

Vercel ejecuta la verificación estática y publica `public/`. El servidor de desarrollo acepta `--host` y `--port`.

Las pruebas verifican presupuestos vacíos, lectura de montos en COP, independencia entre marcas, ecuaciones, presupuesto cero, saturación, tasas ponderadas, redistribución y snapshots. La revisión de navegador cubre edición y recarga, escenarios por marca, exportación, búsqueda, modales y pantallas de 320 y 390 px.

## Modelo

**Universos y tasas iniciales son hipótesis editables; no son resultados medidos ni benchmarks certificados. Los costos de la simulación libre son ilustrativos. Los CPM objetivo de enero–febrero equivalen al 95% de las referencias anteriores del cliente y son hipótesis por validar durante la pauta.** La app no conecta cuentas de anuncios o GA4.

- CPM: `impresiones = inversión / CPM × 1.000`.
- `clics = impresiones × CTR / 100`.
- Search: `clics = inversión / CPC`; `impresiones = clics / (CTR / 100)`.
- `sesiones = clics × llegada a sesión / 100`.
- `contactos efectivos = suma(impresiones / repetición base de cada medio)`.
- `alcance = U × (1 − exp(−contactos efectivos / U))`.
- `cobertura = alcance / U × 100`.

El alcance aproxima la saturación dentro del universo de cada marca, bajo un supuesto homogéneo de exposición; no es una deduplicación medida. Los universos iniciales de Tarrito Rojo (8 M), Pads (4 M) y Cuidaderm (5 M) son hipótesis editables por separado. No se agregan universos ni alcances entre marcas.

Prudente: costos × 1,20, CTR × 0,80 y llegada × 0,90. Optimista: costos × 0,85, CTR × 1,15 y llegada × 1,05. Tasas limitadas al 100%; no son intervalos estadísticos. La duración cambia el ritmo diario, no el total para una misma inversión.

## Persistencia y fuentes

Configuraciones y escenarios se conservan en `localStorage`, bajo `jgb-audience-lab-v2`. No se activan campañas ni se transmite inversión a plataformas. El CSV incluye los parámetros y resultados de la marca activa. La metodología y los sitios oficiales están disponibles en la app. Créditos en `public/assets/SOURCES.md`.

Las pruebas del plan mensual verifican fechas inclusivas, inversión diaria, BB separado de sell-out, sensibilidad de CPM, frecuencia objetivo, migración de configuraciones, dos audiencias, materiales y aceptación del 15% exacto.

## Ajuste de eficiencia y presión

- Referencias CPM originales Meta/TikTok/YouTube: Tarrito 942/1.057/1.565; Pads 859/812/1.950; Cuidaderm 913/807/1.268. La tabla del plan muestra los objetivos nuevos, conservando centavos.
- Para igual inversión y mix, CPM ×0,95 produce impresiones ÷0,95 (+5,263%). CTR, llegada, CVR y unidades por compra se conservan. La repetición no multiplica las ventas por sí sola.
- Se calcula la frecuencia anterior real de cada medio, `F = I / (U × (1 − exp(−I / (repetición × U))))`, y el objetivo `F + 1,5`. Con las impresiones nuevas, `R_obj = I_nueva / F_obj` y `repetición_nueva = −I_nueva / (U × log1p(−R_obj/U))`. La curva de alcance existente se conserva.
- Si el objetivo requiere más universo del disponible o excede los límites del factor, se mantiene un resultado finito y la interfaz marca la diferencia; nunca se fabrica alcance. Sin inversión se conserva el presupuesto vacío/cero, sin entrega proyectada.
- La tabla de Resumen, Medios y Simulador muestra CPM anterior/actual, frecuencia anterior/objetivo/actual. Los objetivos guardan la referencia del ajuste; las ediciones posteriores pueden apartar el escenario de ese objetivo. El CSV incluye los mismos datos.
- Sustento operativo: concentrar la inversión en dos audiencias, probar piezas y ubicaciones, y renovar creatividades para acompañar la mayor repetición. Es una meta de planeación, no un descuento negociado ni una garantía estadística. Fuentes oficiales enlazadas en la app: simplificación de conjuntos (Meta) y renovación ante fatiga (TikTok).
- Pruebas: 18 filas de marca/mes/plataforma, migración idempotente con valores personalizados, snapshots históricos, presupuesto cero/vacío, saturación, precisión de CPM y coherencia de exportación.
