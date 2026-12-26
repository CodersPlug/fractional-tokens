# Prototipo: préstamo colateralizado

**prototipo, no es una oferta.** Este directorio es una demostración clicable. No modifica el sitio Fractional de la raíz del repositorio.

Intención de producto usada: dueños de propiedades vacacionales obtienen liquidez usando sus propiedades como colateral. La mecánica de préstamo no estaba especificada. La UX de Aave es un supuesto de prototipo. Todas las pantallas, números y parámetros son supuestos, no decisiones de producto.

Esto no es una opinión legal.

## Cómo abrirlo

Desde la raíz del repositorio:

```bash
python3 -m http.server 8765 --directory prototipo-prestamo-aave
```

Abrir `http://127.0.0.1:8765/`.

También se puede abrir `index.html` como archivo local; el servidor es preferible.

## Pantallas

- Panel
- Mercados
- Detalle de colateral (Brisas de Mar Azul, Finca María Cristina)
- Suministrar
- Pedir
- Reembolsar
- Retirar
- Riesgo (factor de salud, LTV, umbral de liquidación)
- Supuestos

## Activo de préstamo

`uP` — unidad de prototipo. No es ARS, USD, USDC ni una oferta viva.
