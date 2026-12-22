# Alternativa de diseño: un solo libro (como Odoo y SAP)

> Nota para cuando este proyecto necesite contabilidad, caja o cobranzas. Salió de una discusión de diseño en San Roque (diciembre de 2026), donde se evaluó y se descartó **por ahora**, porque allí ya había un diseño cerrado que habría que reabrir. En un proyecto nuevo no existe ese costo, así que conviene considerarlo desde el principio.

## La idea
Hay **un solo lugar donde viven las líneas de dinero: el asiento contable**. Un cobro, un pago o una transferencia no guardan sus propias líneas: son un documento (con su estado, su tercero y su medio de pago) que **apunta a un asiento**, y las líneas del asiento son las únicas. Lo propio de tesorería (fecha de acreditación, sesión de caja, cheque) se guarda en una tabla que **extiende la línea** de la cuenta de dinero.

## Un ejemplo
Se paga una factura de $100.000 a un proveedor, con una retención de $5.000: salen $95.000 del banco.

**Con un solo libro** (6 filas, cada importe una sola vez):

| Tabla | Filas |
|---|---|
| Operación | El pago n.º 56, con su `asiento_id` |
| Asiento | El asiento n.º 900 |
| Líneas del asiento | Proveedores debe $100.000 (con el tercero), Retención haber $5.000, Banco haber $95.000 |
| Extensión de tesorería | Una fila sobre la línea del banco: fecha de acreditación, sesión de caja, medio de pago |

**Con documento y asiento por separado** (el patrón de San Roque, 8 filas, el importe en tres lugares):

| Tabla | Filas |
|---|---|
| Operación | El pago n.º 56 |
| Conceptos | Proveedores $100.000 (debe), Retención $5.000 (haber) |
| Movimientos | Banco, sale $95.000 |
| Asiento y líneas | El asiento n.º 900 con las mismas tres líneas |

## Qué hacen los ERP de referencia
Conclusiones de estudiar su código y documentación (parte confirmada, parte inferida; los ejemplos de asientos los armamos por lógica):
- **Odoo:** caja y banco son diarios; un pago (`account.payment`) apunta a un asiento (`account.move`) con sus líneas: liquidez, contrapartida y, si hay, ajuste. Las retenciones, el pronto pago y las diferencias de pago son líneas del asiento con cuenta propia. El tercero va en el pago, en el asiento y en cada línea. El saldo de un banco sale de sumar las líneas.
- **SAP:** el banco es una cuenta de mayor; Cash Management no contabiliza, solo lee y planifica. El tercero va en la posición del documento. Los descuentos, las retenciones y las diferencias son líneas del documento de pago.
- Los dos tratan al cheque como un registro de seguimiento que apunta a una línea, y a las diferencias de caja y de cambio como líneas con cuenta propia.

## Ventajas
- Una sola fuente de verdad: el importe está una vez, y no hay que mantener coherentes tres tablas.
- Menos tablas, y el libro mayor por tercero sale directo.
- El saldo y la conciliación bancaria salen del libro.
- Moneda extranjera y varios terceros en un mismo pago entran de forma natural, con la moneda y el tercero en cada línea.

## Desventajas
- Los **borradores** (autorización en dos pasos) obligan a que el asiento pueda estar en borrador, con líneas editables hasta contabilizarse; eso choca con la regla de que lo contabilizado no se edita.
- Toda la tesorería queda atada al esquema contable.
- Cada cuenta de dinero necesita **su propia** cuenta contable (una a una), porque el saldo sale de las líneas de esa cuenta: dos cajas que compartan una cuenta no se distinguen.
- Si se parte de un diseño ya hecho, hay que rediseñarlo: reabre decisiones cerradas.

## Cuándo elegirlo
- Si el proyecto empieza de cero y va a llevar contabilidad real.
- Si el libro mayor por tercero y la conciliación bancaria son prioridad.
- Si no hace falta un circuito de borrador y autorización.

Si lo único que se necesita es llevar caja y cobranzas simples, alcanza con el patrón de documento que genera un asiento.
