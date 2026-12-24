# Decisiones de diseño

**Idioma:** [Castellano](decisiones-de-diseno.md) · [English](../en/design-decisions.md) · [Portada](README.md) · [Índice bilingüe](../README.md)

## Para qué es este diseño

Presentar a Fractional como marca de tokenización y operador de tokens de activos del mundo real (RWA), con dos productos: Brisas de Mar Azul y el predio de la ruta 215 en el Partido de Brandsen.

El pedido nombró «RCA» y «RCBA». Esas siglas no son términos de las fuentes del proyecto. El término que usan las notas es **RWA**.

## Nombres

| Producto | Nombre en el diseño | Motivo |
| --- | --- | --- |
| Mar Azul | Brisas de Mar Azul | Es el nombre que usa el sitio original. |
| Brandsen | Finca María Cristina | Es el nombre que usa la ficha del sitio original. Otro párrafo escribe Fincas Maria Cristina. |
| Brandsen | Rótulo pedido: Brisas de Branson | Se muestra solo como el nombre que pidió el usuario. El sitio original no lo usa. No se inventa un desarrollo en otra localidad. |
| Partido | Brandsen | Grafía del partido. |

Casa Haras del Sur y Casa Campos de Roca II quedan fuera de este producto.

## Qué se conservó del sitio original

- Logo, Poppins, bordó `#7a0d44`, texto `#222`, encabezado blanco y fotos publicadas en fractional.com.ar.
- Datos de contacto publicados.
- Hechos de las fichas: seis aparts, distancias, 55 hectáreas, nombres de chacras y lofts, 99 km.

Las cifras «+20», «+5000», «20» y «10» se conservan en la variante clásica porque la portada original las publica.

## Qué cambió el copy

El diseño:

- presenta token de título y token de uso;
- crea una sección de custodia, porque el sitio original no informa custodia;
- deja la custodia de terceros como optativa y la billetera privada como alternativa;
- marca la inscripción PSAV de categoría 4 como escenario hipotético, sin número de registro.

El copy no publica precio, no fija una cantidad de fracciones y no elige un único número de semanas. El sitio original usa «semanas», «un mes al año» y, en 2019, «4 semanas», sin atar esas cifras a estos complejos. El diseño no promete renta, no formula una oferta pública y no afirma afiliación a RCI ni a Interval. No presenta a Fractional como emisor autorizado por la CNV.

## Variantes

Hay tres variantes navegables. Cada una tiene inicio, Brisas de Mar Azul, Finca María Cristina, tokens, custodia y contacto.

| Variante | Carpeta | Criterio |
| --- | --- | --- |
| Clásico | `/cursor/stores/self/docs/fractional-tokens/variante-clasico/` | Carrusel, cifras y fichas con foto, lo más cercano a la portada original. |
| Editorial | `/cursor/stores/self/docs/fractional-tokens/variante-editorial/` | Portada partida y bandas de producto. |
| Fichas | `/cursor/stores/self/docs/fractional-tokens/variante-fichas/` | Lista de fichas apiladas. |

**Variante recomendada:** `variante-clasico`, porque conserva el carrusel, las cifras, el encabezado y las fichas del sitio original. Es la carpeta lista para publicar, con HTML estático y rutas relativas. Esta documentación no la publica.

## Implementación

La red de trabajo y el registro de transacciones quedan en Ethereum. El detalle está en [Implementación](implementacion.md).

## Navegación

- [Análisis del sitio original](analisis-sitio-original.md)
- [Design decisions](../en/design-decisions.md)
