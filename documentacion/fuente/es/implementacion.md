# Implementación

**Idioma:** [Castellano](implementacion.md) · [English](../en/implementation.md) · [Portada](README.md) · [Índice bilingüe](../README.md)

**Fecha:** 24 de diciembre de 2026 (America/Buenos_Aires).  
**Límite:** este texto describe el pedido de implementación corregido. No es un dictamen, ni una autorización de la CNV, ni una cotización de gas. Las lecturas de exploradores cambian. Ninguna cifra de esta página es el costo medido de una transferencia del token de este diseño.

## Pedido corregido

El pedido de implementación queda así:

1. La red de trabajo es **Ethereum**. Avalanche queda descartada como blockchain principal.
2. El registro de las transacciones queda en **Ethereum**.
3. Las comisiones altas de gas se mitigan con mecanismos que operan sobre esa red, dentro de la normativa aplicable.
4. El equipo usa **Kiro** para escribir y gestionar el código de los contratos inteligentes. La auditoría, la verificación y el red teaming se planifican como procesos aparte dentro de ese flujo.

Las notas previas del proyecto ya recomendaban Ethereum mainnet y un solo registro del token:

- `/cursor/stores/self/docs/documento-final-sidechain-mainnet.md`
- `/cursor/stores/self/docs/anclaje-l2-mainnet-rwa.md`
- `/cursor/stores/self/docs/cadena-rwa-wallets-custodiales.md`

La corrección coincide con esa recomendación de red: una sola cadena, Ethereum, y el asiento de cada transferencia en esa misma cadena.

## Una sola red: Ethereum

El token de título y el token de uso de Brisas de Mar Azul y de Finca María Cristina viven en Ethereum. El contrato que registra tenedores es el de esa red. Cada transferencia admitida queda asentada en Ethereum.

Ethereum es una red pública compatible con EVM. ERC-3643, el estándar Final que las notas usan como referencia de token permissionado, corre en Ethereum y la fábrica oficial de producción lo lista para esa red. La norma argentina no impone ERC-3643. Pide un estándar idóneo y contratos que impidan transferencias no permitidas.

El Título XXII, artículo 12, inciso d), pide declarar si la red es pública, privada o permisionada. Este diseño declara Ethereum como red pública. El artículo 9 habla de neutralidad tecnológica. La norma, en los textos que citan las notas, no nombra una cadena concreta.

Queda abierta la consulta que las notas ya dejaron planteada: si una red pública, con token permissionado y circulación solo entre los PSAV designados, es un protocolo descentralizado en el sentido del artículo 5, inciso f). Esta página no cierra esa consulta y no atribuye a la CNV una autorización.

Avalanche no forma parte de la red de trabajo de este diseño.

## Registro de transacciones en Ethereum

El registro canónico de una transferencia es la transacción incluida en un bloque de Ethereum. El explorador público de esa red muestra el hash, el bloque, el emisor, el destinatario y el resultado. Ese asiento es el registro de la transacción.

El documento de emisión, si el instrumento entra al Título XXII, declara la red. El Capítulo III, artículo 16, pide al PSAV de categoría 4 declarar las redes usadas para la custodia y las direcciones operativas, y publicar la prueba de reservas. En este diseño esa red es Ethereum. La inscripción PSAV de Fractional sigue siendo un **escenario hipotético**: no fue verificada, no se atribuye como hecho a Fractional Consulting Group S.R.L. y no hay número de registro. Ver [escenario hipotético PSAV categoría 4](escenario-psav-categoria-4.md).

Si el titular pide custodia de terceros, la dirección custodiada está en Ethereum. Si el titular se lleva el token a su billetera privada, el saldo sigue en el contrato de Ethereum. Ver [custodia optativa](custodia-optativa.md).

## Por qué el gas de Ethereum puede subir

ethereum.org describe el gas como la unidad que mide el trabajo de cómputo de una transacción. La comisión es el gas usado multiplicado por el precio por unidad. Ese precio tiene dos partes: la tarifa base, que fija el protocolo y se quema, y la propina de prioridad, que va al validador. La tarifa base sube o baja hasta un 12,5 % por bloque según el bloque anterior haya quedado por encima o por debajo del tamaño objetivo. Una transferencia simple de ETH usa 21.000 unidades de gas. Una llamada a un contrato usa más, según el código.

Las comisiones suben cuando hay demanda: los usuarios ofrecen una propina mayor para entrar en el bloque siguiente, y los contratos complejos consumen más gas.

Lectura de Etherscan el 24/12/2026, durante esta documentación: tarifa standard 0,097 gwei; la acción standard figuró en USD 0,003; un swap de ejemplo, en USD 0,054; un puente, en USD 0,017. Etherscan dejó vacía la hora de refresco. El último bloque mostrado fue 26.700.076. Esas acciones no son una transferencia del token de este diseño. El costo de esa transferencia depende del contrato de cumplimiento y no se midió aquí.

Las notas del proyecto, en la mañana del mismo día, leyeron la acción standard de Ethereum entre USD 0,003 y USD 0,005. Esas lecturas también cambian.

## Opciones para mitigar gas alto en Ethereum

Cada opción indica qué hace, qué fundamento público tiene y qué límite normativo le corresponde. Ninguna de estas opciones es una autorización de la CNV.

### 1. Operar en la misma red y elegir el momento

El fundamento es el mecanismo de tarifa base de ethereum.org: el precio por gas cambia bloque a bloque. Una operación que puede esperar se envía cuando la tarifa base y la propina están más bajas. El operador fija `maxFeePerGas`, el techo que está dispuesto a pagar. Si el techo queda por debajo de la tarifa base, la transacción no entra. Si el techo es mayor, se devuelve la diferencia.

Para un producto de estadías y de transferencias poco frecuentes, encolar lo que no es urgente reduce el gas pagado sin cambiar de red. El registro sigue en Ethereum.

Límite: demorar una transferencia no puede usarse para dejar un saldo fuera del registro que el PSAV debe mantener. El artículo 5, inciso e), del Título XXII pide sincronización entre las plataformas de los PSAV intervinientes. La cola es una espera de envío. El asiento, cuando ocurre, es la transacción de Ethereum.

### 2. Que el gas lo pague quien opera las billeteras

En el modelo de custodia optativa, si el titular pide custodia, el PSAV administra esa billetera y puede pagar el gas de las operaciones que envía. Si el titular autocustodia, paga el gas de su propia billetera.

Esto no elimina la comisión. Cambia quién la paga. Las notas del proyecto ya describieron este camino para un producto custodial: el pico de Ethereum sigue existiendo, y el operador puede fijar un techo y encolar.

Límite: pagar el gas de una billetera custodial es un costo operativo del custodio. No autoriza a mover el token fuera de las direcciones admitidas. La categoría 4, en el escenario hipotético, alcanza la custodia o administración para otra persona. La autocustodia, en la que el usuario conserva el control exclusivo, queda fuera de esa categoría y sigue siendo una opción del titular.

### 3. Agrupar llamadas en una sola transacción

ethereum.org indica que toda transacción paga un costo intrínseco de 21.000 de gas antes de ejecutar el código. Enviar diez operaciones por separado paga ese costo diez veces. Agrupar varias llamadas en una transacción paga ese costo una vez y deja el resto del gas en la ejecución.

Fundamento público:

- ethereum.org presenta [Multicall3](https://ethereum.org/developers/tools/multicall3/) como el contrato canónico para agrupar muchas lecturas o escrituras en una sola transacción.
- OpenZeppelin documenta un contrato `Multicall` que permite agrupar llamadas en una transacción.
- ERC-4337 permite que una cuenta de contrato ejecute varias llamadas dentro de una `UserOperation`.

Límite para este token: el contrato del token tiene que seguir comprobando cada transferencia. Agrupar no puede saltear la identidad, la lista de direcciones admitidas ni la pausa. El artículo 5, inciso f), pide contratos que impidan transferencias no permitidas. Un agrupador genérico no reemplaza esa comprobación. Si el agrupador recibe el token, ese movimiento tiene que estar dentro del perímetro de los PSAV designados. Las notas recomiendan que el valor no salga de ese perímetro.

El repositorio de Multicall3 advierte que el uso para escrituras no está auditado por ese proyecto y que el contrato no debe recibir aprobaciones para gastar tokens. Un despliegue de este diseño tendría que auditar el agrupador que use. Esa auditoría no está hecha en esta documentación.

### 4. Meta-transacciones: ERC-2771

[ERC-2771](https://eips.ethereum.org/EIPS/eip-2771), que las notas del proyecto registran como Final, define un contrato receptor que acepta una llamada reenviada por un forwarder de confianza. Quien firma autoriza. Un relayer paga el gas.

El estándar advierte que un forwarder malicioso puede falsificar al remitente. El contrato receptor tiene que comprobar que confía en el forwarder. Cambiar la lista de forwarders tiene que estar restringido. El estándar recomienda que esa lista sea inmutable o que solo el dueño del contrato pueda modificarla.

En este diseño, ERC-2771 puede servir para que el operador pague el gas de una operación autorizada. El gas se sigue pagando a Ethereum. El registro de la transferencia sigue siendo la transacción de Ethereum.

Límite: el relayer y el forwarder no pueden quedar como destinatarios del valor. La transferencia del token sigue las reglas del contrato y el perímetro de los PSAV. Un forwarder que no sea parte de ese diseño no recibe el token.

### 5. Cuentas de contrato y paymaster: ERC-4337

[ERC-4337](https://eips.ethereum.org/EIPS/eip-4337) define una `UserOperation` y un paymaster: el contrato que paga la transacción en lugar del remitente. El depósito que cubre ese gas es ether. Un bundler agrupa varias `UserOperation` en una llamada a `handleOps`. El gas de la red se sigue pagando.

Esto mitiga el gas del titular cuando el operador patrocina la comisión, y permite agrupar operaciones. No baja por sí solo el precio del gas de Ethereum.

Límite: el paymaster paga ether. No recibe el token de título ni el token de uso. Si la cuenta de contrato es la billetera del titular o del PSAV, esa dirección tiene que poder figurar en el registro de identidad del token y, si hay custodia de terceros, en el diagrama de billeteras que pide el artículo 16. Una cuenta de contrato no reemplaza la identificación del titular.

### 6. Menos trabajo dentro del contrato

ethereum.org muestra que escribir un slot nuevo de almacenamiento cuesta mucho más que operar en memoria o en la pila: el ejemplo de la documentación asigna 22.100 de gas a un `SSTORE` de un slot nuevo. Un contrato que escribe menos, que reutiliza almacenamiento y que evita llamadas externas innecesarias consume menos gas en cada transferencia.

ERC-3643 comprueba identidad y reglas de cumplimiento antes de cada transferencia. Esa comprobación es parte del control que pide el Título XXII. Abaratar el contrato no puede quitar esa comprobación. El costo de un transfer de este diseño no se midió en esta documentación.

### 7. Capas 2 de Ethereum, documentadas y no adoptadas

ethereum.org presenta la capa 2 como la iniciativa principal para bajar el costo de gas. Un rollup ejecuta transacciones fuera de la capa 1 y publica los datos en Ethereum, en `calldata` o en blobs. Los rollups optimistas agrupan transacciones y usan un período de impugnación. Los rollups de conocimiento cero agrupan transacciones y publican una prueba de validez. En ambos casos el usuario paga una comisión de la capa 2, y el rollup paga a Ethereum el costo de publicar los datos.

Ese mecanismo existe y baja comisiones porque reparte el costo de Ethereum entre muchas transacciones del rollup. También cambia la red donde se ejecuta y se asienta el saldo: el contrato del token viviría en la capa 2, y Ethereum recibiría los datos o la prueba del rollup.

La corrección de este pedido fija **una sola red: Ethereum**, y mantiene el registro de las transacciones en Ethereum. Por eso la capa 2 queda documentada como opción técnica de mitigación y **no se adopta** en este diseño. Mudar el token a una capa 2 dejaría el asiento de la transferencia en otra red.

Las notas del proyecto agregaron, para Arbitrum, Base y OP Mainnet, que Chainlink pide leer un feed de disponibilidad del secuenciador. Esa dependencia no aparece en Ethereum mainnet. La CNV, en los textos que revisaron esas notas, no publicó una autorización ni una prohibición de una capa 2 por ese nombre. La falta de mención no es una autorización. Este diseño no usa esa vía.

### 8. Monitorear el precio y fijar un techo

ethereum.org remite a estimadores públicos, entre ellos el gas tracker de Etherscan, para ver el precio antes de enviar. El operador puede leer la tarifa base, fijar `maxFeePerGas` y no enviar si el techo de costo de esa operación se supera. El techo es una regla operativa. No cambia la red ni el registro.

## Qué queda fuera de la mitigación

Estas conductas no se usan para bajar el gas:

- Sacar el token del contrato de Ethereum hacia un puente, un exchange descentralizado o un protocolo que preste servicios con activos virtuales. El artículo 5, inciso f), prohíbe transferir o negociar el valor representado digitalmente fuera de los PSAV intervinientes y hacia o dentro de esos protocolos.
- Dejar de comprobar cada transferencia para ahorrar gas.
- Presentar una lectura de gas de hoy como un costo fijo o como el costo de este token.
- Atribuir a la CNV una autorización de red, de capa 2, de agrupador, de relayer o de paymaster. Esa autorización no está en las fuentes de esta documentación.

## Kiro para el código de los contratos

Kiro, escrito K-I-R-O, es la plataforma con la que el equipo desarrolla el código de los contratos inteligentes. El equipo escribe y gestiona ese código en Kiro. La auditoría, la verificación y el red teaming se planifican como procesos aparte dentro de ese mismo flujo de trabajo.

### Qué publica Kiro sobre su plataforma

La documentación oficial, [kiro.dev/docs](https://kiro.dev/docs/), presenta a Kiro como un entorno de desarrollo con IA para construir software desde el prototipo hasta producción. Un mismo motor de agente alimenta el IDE, la extensión para VS Code, la CLI, la web y el móvil. La configuración del proyecto vive en `.kiro/`.

La portada, [kiro.dev](https://kiro.dev/), dice que Kiro es un sistema de ingeniería con agentes, disponible como IDE, CLI, web, móvil y Kiro Crew. Dice también que lo construye y opera AWS, con SSO, gobierno, cumplimiento e indemnidad de propiedad intelectual con exclusiones de modelo.

### Capacidades de desarrollo que la documentación publica

| Capacidad publicada | Uso en el desarrollo de los contratos |
| --- | --- |
| Specs | Requisitos, diseño y tareas. Genera `requirements.md` o `bugfix.md`, `design.md` y `tasks.md`. |
| Chat | El equipo escribe y corrige código con el contexto del proyecto. |
| Steering | Convenciones del proyecto en `.kiro/steering/`, por ejemplo las reglas de este diseño. |
| Hooks | Disparadores que ejecutan un prompt o un comando ante un evento del trabajo. |
| MCP | Conexión a herramientas y datos externos. |
| CLI y CI | La CLI tiene modo headless e integración con CI. |
| Web | Sesiones que planifican, implementan y abren pull requests. |
| Permisos, checkpoints, Kiroignore | Control de lo que el agente puede hacer, deshacer cambios y dejar secretos fuera de su alcance. |

### Procesos aparte dentro del flujo

Dentro del flujo de Kiro, el equipo planifica tres procesos separados del acto de escribir el código:

1. **Verificación.** Comprobar que el contrato cumple los requisitos del spec: transferencias solo entre direcciones admitidas, pausa, y el registro en Ethereum.
2. **Auditoría.** Revisión del código de los contratos por un proceso de auditoría, con su propio alcance y su propio informe.
3. **Red teaming.** Ejercicio de ataque planificado sobre los contratos y sobre el flujo de custodia, como proceso distinto del desarrollo.

Kiro es la herramienta donde el equipo escribe, versiona y sigue el código. Esos tres procesos se organizan como etapas propias del flujo de trabajo.

## Fuentes

Pedido y notas del proyecto:

- `/cursor/stores/self/docs/documento-final-sidechain-mainnet.md`
- `/cursor/stores/self/docs/anclaje-l2-mainnet-rwa.md`
- `/cursor/stores/self/docs/cadena-rwa-wallets-custodiales.md`
- `/cursor/stores/self/docs/registro-psav-cnv.md`

Normas citadas a través de esas notas:

- Título XXII: https://www.argentina.gob.ar/normativa/recurso/219405/texact-TituloXXII-CapI/htm
- Capítulo III: https://servicios.infoleg.gob.ar/infolegInternet/anexos/215000-219999/219405/texact-TituloXIV-CapIII.htm

Gas, agrupación y cuentas:

- https://ethereum.org/developers/docs/gas/
- https://ethereum.org/developers/tools/multicall3/
- https://ethereum.org/developers/docs/scaling/optimistic-rollups/
- https://ethereum.org/developers/docs/scaling/zk-rollups/
- https://ethereum.org/layer-2/learn/
- https://eips.ethereum.org/EIPS/eip-2771
- https://eips.ethereum.org/EIPS/eip-4337
- https://etherscan.io/gastracker
- https://docs.erc3643.org/erc-3643/smart-contracts-library/tokens-factory/official-factories-and-gateways

Kiro:

- https://kiro.dev/
- https://kiro.dev/docs/
- https://kiro.dev/docs/specs/
- https://kiro.dev/docs/steering/
- https://kiro.dev/docs/hooks/

## Navegación

- [Portada en castellano](README.md)
- [Implementation in English](../en/implementation.md)
- [Índice bilingüe](../README.md)
