# Design decisions

**Language:** [English](design-decisions.md) · [Castellano](../es/decisiones-de-diseno.md) · [Home](README.md) · [Bilingual index](../README.md)

## What this design is for

To present Fractional as a tokenization brand and token operator for real-world assets (RWA), with two products: Brisas de Mar Azul and the route 215 property in Partido de Brandsen.

The request used the labels “RCA” and “RCBA”. Those labels are not terms in the project sources. The term the notes use is **RWA**.

## Names

| Product | Name in the design | Reason |
| --- | --- | --- |
| Mar Azul | Brisas de Mar Azul | The name used by the original site. |
| Brandsen | Finca María Cristina | The name used by the original site listing. Another paragraph writes Fincas Maria Cristina. |
| Brandsen | Requested label: Brisas de Branson | Shown only as the name the user requested. The original site does not use it. No development in another locality is invented. |
| Partido | Brandsen | Spelling of the partido. |

Casa Haras del Sur and Casa Campos de Roca II stay outside this product.

## What was kept from the original site

- Logo, Poppins, burgundy `#7a0d44`, text `#222`, white header, and photos published on fractional.com.ar.
- Published contact details.
- Listing facts: six aparts, distances, 55 hectares, chacra and loft names, 99 km.

The figures “+20”, “+5000”, “20”, and “10” stay in the classic variant because the original homepage publishes them.

## What the copy changed

The design:

- presents a title token and a use token;
- creates a custody section, because the original site has no custody information;
- keeps third-party custody optional and the private wallet as the alternative;
- marks PSAV category 4 registration as a hypothetical scenario, with no registry number.

The copy does not publish a price, does not set a number of fractions, and does not choose a single number of weeks. The original site uses “semanas”, “un mes al año”, and, in 2019, “4 semanas”, without tying those figures to these complexes. The design does not promise rent, does not make a public offering, and does not claim RCI or Interval affiliation. It does not present Fractional as a CNV-authorized issuer.

## Variants

There are three navigable variants. Each has a home page, Brisas de Mar Azul, Finca María Cristina, tokens, custody, and contact.

| Variant | Folder | Criterion |
| --- | --- | --- |
| Classic | `/cursor/stores/self/docs/fractional-tokens/variante-clasico/` | Carousel, figures, and photo cards, closest to the original homepage. |
| Editorial | `/cursor/stores/self/docs/fractional-tokens/variante-editorial/` | Split homepage and product bands. |
| Cards | `/cursor/stores/self/docs/fractional-tokens/variante-fichas/` | Stacked listing cards. |

**Recommended variant:** `variante-clasico`, because it keeps the carousel, figures, header, and cards of the original site. It is the folder ready to publish, with static HTML and relative paths. This documentation does not publish it.

## Implementation

The working network and the transaction record stay on Ethereum. Detail is in [Implementation](implementation.md).

## Navigation

- [Original site analysis](original-site-analysis.md)
- [Decisiones de diseño](../es/decisiones-de-diseno.md)
