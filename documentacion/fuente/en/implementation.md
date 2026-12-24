# Implementation

**Language:** [English](implementation.md) · [Castellano](../es/implementacion.md) · [Home](README.md) · [Bilingual index](../README.md)

**Date:** 24 December 2026 (America/Buenos_Aires).  
**Limit:** this page describes the corrected implementation request. It is not a legal opinion, a CNV authorization, or a gas quote. Explorer readings change. No figure on this page is a measured cost of a transfer of this design’s token.

## Corrected request

The implementation request now stands as follows:

1. The working network is **Ethereum**. Avalanche is set aside as the primary blockchain.
2. Transaction records stay on **Ethereum**.
3. High gas fees are mitigated with mechanisms that operate on that network, within the applicable rules.
4. The team uses **Kiro** to write and manage the smart-contract code. Audit, verification, and red teaming are planned as separate processes inside that workflow.

Earlier project notes already recommended Ethereum mainnet and a single token registry:

- `/cursor/stores/self/docs/documento-final-sidechain-mainnet.md`
- `/cursor/stores/self/docs/anclaje-l2-mainnet-rwa.md`
- `/cursor/stores/self/docs/cadena-rwa-wallets-custodiales.md`

The correction matches that network recommendation: one chain, Ethereum, and each permitted transfer recorded on that same chain.

## One network: Ethereum

The title token and the use token for Brisas de Mar Azul and Finca María Cristina live on Ethereum. The contract that records holders is the contract on that network. Each permitted transfer is recorded on Ethereum.

Ethereum is a public EVM network. ERC-3643, the Final standard that the project notes use as the reference for a permissioned token, runs on Ethereum, and the official production factory lists that network. Argentine rules do not require ERC-3643. They require a suitable standard and contracts that block transfers that are not permitted.

Título XXII, article 12, item d), requires a statement of whether the network is public, private, or permissioned. This design declares Ethereum as a public network. Article 9 refers to technological neutrality. The rules cited by the notes do not name a specific chain.

One consultation that the notes already left open remains open: whether a public network, with a permissioned token and circulation only among the designated PSAVs, is a decentralized protocol within the meaning of article 5, item f). This page does not close that consultation and does not attribute an authorization to the CNV.

Avalanche is not part of this design’s working network.

## Transaction records on Ethereum

The canonical record of a transfer is the transaction included in an Ethereum block. The public explorer for that network shows the hash, the block, the sender, the recipient, and the result. That entry is the transaction record.

If the instrument falls under Título XXII, the offering document declares the network. Capítulo III, article 16, requires a category 4 PSAV to declare the networks used for custody and the operating addresses, and to publish a proof of reserves. In this design that network is Ethereum. Fractional’s PSAV registration remains a **hypothetical scenario**: it was not verified, it is not attributed as fact to Fractional Consulting Group S.R.L., and there is no registry number. See [hypothetical PSAV category 4 scenario](hypothetical-psav-category-4.md).

If the holder requests third-party custody, the custodied address is on Ethereum. If the holder takes the token to a private wallet, the balance remains on the Ethereum contract. See [optional custody](optional-custody.md).

## Why Ethereum gas can rise

ethereum.org describes gas as the unit that measures the computational work of a transaction. The fee is gas used multiplied by the price per unit. That price has two parts: the base fee, set by the protocol and burned, and the priority tip, paid to the validator. The base fee rises or falls by up to 12.5% per block, depending on whether the previous block was above or below the target size. A simple ETH transfer uses 21,000 gas. A contract call uses more, depending on the code.

Fees rise when demand rises: users offer a higher tip to enter the next block, and complex contracts consume more gas.

Etherscan reading on 24/12/2026, during this documentation: standard fee 0.097 gwei; the standard action was shown at USD 0.003; an example swap at USD 0.054; a bridge at USD 0.017. Etherscan left the refresh time blank. The last block shown was 26,700,076. Those actions are not a transfer of this design’s token. The cost of that transfer depends on the compliance contract and was not measured here.

Project notes, on the morning of the same day, read Ethereum’s standard action between USD 0.003 and USD 0.005. Those readings also change.

## Options for mitigating high gas on Ethereum

Each option states what it does, the public basis for it, and the regulatory limit that applies. None of these options is a CNV authorization.

### 1. Stay on the same network and choose the moment

The basis is the base-fee mechanism described by ethereum.org: the price per gas changes from block to block. An operation that can wait is sent when the base fee and the tip are lower. The operator sets `maxFeePerGas`, the ceiling it is willing to pay. If the ceiling is below the base fee, the transaction is not included. If the ceiling is higher, the difference is refunded.

For a product of stays and infrequent transfers, queueing work that is not urgent reduces gas paid without changing networks. The record stays on Ethereum.

Limit: delaying a transfer cannot be used to leave a balance outside the record that the PSAV must keep. Título XXII, article 5, item e), requires synchronization among the platforms of the intervening PSAVs. The queue is a delay in sending. The entry, when it happens, is the Ethereum transaction.

### 2. Have the wallet operator pay the gas

In the optional-custody model, if the holder requests custody, the PSAV administers that wallet and can pay the gas of the operations it sends. If the holder self-custodies, the holder pays the gas of the private wallet.

This does not remove the fee. It changes who pays it. The project notes already described this path for a custodial product: the Ethereum spike remains, and the operator can set a ceiling and queue work.

Limit: paying gas for a custodial wallet is an operating cost of the custodian. It does not authorize moving the token outside the permitted addresses. Category 4, in the hypothetical scenario, covers custody or administration for another person. Self-custody, where the user keeps exclusive control, falls outside that category and remains an option for the holder.

### 3. Batch calls into one transaction

ethereum.org states that every transaction pays an intrinsic cost of 21,000 gas before the code runs. Sending ten operations separately pays that cost ten times. Batching several calls into one transaction pays that cost once and leaves the rest of the gas to execution.

Public basis:

- ethereum.org presents [Multicall3](https://ethereum.org/developers/tools/multicall3/) as the canonical contract for batching many reads or writes into a single transaction.
- OpenZeppelin documents a `Multicall` contract that batches calls into one transaction.
- ERC-4337 lets a contract account execute several calls inside one `UserOperation`.

Limit for this token: the token contract must still check each transfer. Batching cannot skip identity, the list of permitted addresses, or a pause. Article 5, item f), requires contracts that block transfers that are not permitted. A generic batcher does not replace that check. If the batcher receives the token, that movement must stay inside the perimeter of the designated PSAVs. The notes recommend that the value not leave that perimeter.

The Multicall3 repository warns that write use is unaudited by that project and that the contract should not be approved to spend tokens. A deployment of this design would need to audit the batcher it uses. That audit is not done in this documentation.

### 4. Meta-transactions: ERC-2771

[ERC-2771](https://eips.ethereum.org/EIPS/eip-2771), which the project notes record as Final, defines a recipient contract that accepts a call forwarded by a trusted forwarder. The signer authorizes. A relayer pays the gas.

The standard warns that a malicious forwarder can forge the sender. The recipient contract must check that it trusts the forwarder. Changing the forwarder list must be restricted. The standard recommends that the list be immutable, or that only the contract owner can change it.

In this design, ERC-2771 can let the operator pay the gas of an authorized operation. The gas is still paid to Ethereum. The transfer record remains the Ethereum transaction.

Limit: the relayer and the forwarder cannot become recipients of the value. The token transfer still follows the contract rules and the PSAV perimeter. A forwarder that is not part of this design does not receive the token.

### 5. Contract accounts and a paymaster: ERC-4337

[ERC-4337](https://eips.ethereum.org/EIPS/eip-4337) defines a `UserOperation` and a paymaster: the contract that pays the transaction instead of the sender. The deposit that covers that gas is ether. A bundler batches several `UserOperation` objects into one `handleOps` call. The network gas is still paid.

This can relieve the holder of the fee when the operator sponsors it, and it can batch operations. It does not by itself lower Ethereum’s gas price.

Limit: the paymaster pays ether. It does not receive the title token or the use token. If the contract account is the holder’s wallet or the PSAV’s wallet, that address must be able to appear in the token’s identity registry and, if third-party custody applies, in the wallet diagram required by article 16. A contract account does not replace identification of the holder.

### 6. Less work inside the contract

ethereum.org shows that writing a new storage slot costs far more than working in memory or on the stack: the documentation example assigns 22,100 gas to an `SSTORE` of a new slot. A contract that writes less, reuses storage, and avoids unnecessary external calls consumes less gas on each transfer.

ERC-3643 checks identity and compliance rules before each transfer. That check is part of the control required by Título XXII. Making the contract cheaper cannot remove that check. The cost of a transfer of this design was not measured in this documentation.

### 7. Ethereum layer 2 networks, documented and not adopted

ethereum.org presents layer 2 as the main initiative for lowering gas costs. A rollup executes transactions off layer 1 and posts the data to Ethereum, in `calldata` or in blobs. Optimistic rollups batch transactions and use a challenge period. Zero-knowledge rollups batch transactions and publish a validity proof. In both cases the user pays a layer 2 fee, and the rollup pays Ethereum for posting the data.

That mechanism exists and lowers fees by spreading Ethereum’s cost across many rollup transactions. It also changes the network where the balance is executed and recorded: the token contract would live on the layer 2, and Ethereum would receive the rollup’s data or proof.

The correction to this request sets **one network: Ethereum**, and keeps transaction records on Ethereum. Layer 2 is therefore documented as a technical fee-mitigation option and **is not adopted** in this design. Moving the token to a layer 2 would leave the transfer record on another network.

The project notes added, for Arbitrum, Base, and OP Mainnet, that Chainlink asks readers of Data Feeds to check a sequencer uptime feed. That dependency does not appear on Ethereum mainnet. The CNV, in the texts reviewed by those notes, did not publish an authorization or a prohibition of a layer 2 by that name. Silence is not authorization. This design does not use that path.

### 8. Watch the price and set a ceiling

ethereum.org points to public estimators, including the Etherscan gas tracker, for checking the price before sending. The operator can read the base fee, set `maxFeePerGas`, and withhold the send if the cost ceiling for that operation is exceeded. The ceiling is an operating rule. It does not change the network or the record.

## What fee mitigation does not include

These steps are not used to lower gas:

- Moving the token out of the Ethereum contract to a bridge, a decentralized exchange, or a protocol that provides virtual-asset services. Article 5, item f), prohibits transferring or trading the digitally represented security outside the intervening PSAVs and to or within those protocols.
- Skipping the check on each transfer in order to save gas.
- Presenting today’s gas reading as a fixed cost or as the cost of this token.
- Attributing to the CNV an authorization of a network, a layer 2, a batcher, a relayer, or a paymaster. That authorization is not in the sources of this documentation.

## Kiro for the contract code

Kiro, written K-I-R-O, is the platform the team uses to develop the smart-contract code. The team writes and manages that code in Kiro. Audit, verification, and red teaming are planned as separate processes inside that same workflow.

### What Kiro publishes about its platform

The official documentation, [kiro.dev/docs](https://kiro.dev/docs/), presents Kiro as an AI-powered development environment for building software from prototype to production. One agent engine powers the IDE, the VS Code extension, the CLI, the web app, and mobile. Project configuration lives in `.kiro/`.

The homepage, [kiro.dev](https://kiro.dev/), says Kiro is an agentic AI engineering system, available as an IDE, CLI, web interface, mobile apps, and Kiro Crew. It also says Kiro is built and run by AWS, with SSO, governance, compliance, and IP indemnity with model exclusions.

### Development capabilities the documentation publishes

| Published capability | Use while developing the contracts |
| --- | --- |
| Specs | Requirements, design, and tasks. It generates `requirements.md` or `bugfix.md`, `design.md`, and `tasks.md`. |
| Chat | The team writes and corrects code with the project context. |
| Steering | Project conventions in `.kiro/steering/`, for example the rules of this design. |
| Hooks | Triggers that run a prompt or a command on a work event. |
| MCP | Connection to external tools and data. |
| CLI and CI | The CLI has headless mode and CI integration. |
| Web | Sessions that plan, implement, and open pull requests. |
| Permissions, checkpoints, Kiroignore | Control of what the agent may do, undo of changes, and keeping secrets out of its reach. |

### Separate processes inside the workflow

Inside the Kiro workflow, the team plans three processes apart from the act of writing the code:

1. **Verification.** Check that the contract meets the spec requirements: transfers only among permitted addresses, pause, and the record on Ethereum.
2. **Audit.** Review of the contract code as an audit process, with its own scope and its own report.
3. **Red teaming.** A planned attack exercise on the contracts and on the custody flow, as a process distinct from development.

Kiro is the tool where the team writes, versions, and tracks the code. Those three processes are organized as their own stages of the workflow.

## Sources

Request and project notes:

- `/cursor/stores/self/docs/documento-final-sidechain-mainnet.md`
- `/cursor/stores/self/docs/anclaje-l2-mainnet-rwa.md`
- `/cursor/stores/self/docs/cadena-rwa-wallets-custodiales.md`
- `/cursor/stores/self/docs/registro-psav-cnv.md`

Rules cited through those notes:

- Título XXII: https://www.argentina.gob.ar/normativa/recurso/219405/texact-TituloXXII-CapI/htm
- Capítulo III: https://servicios.infoleg.gob.ar/infolegInternet/anexos/215000-219999/219405/texact-TituloXIV-CapIII.htm

Gas, batching, and accounts:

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

## Navigation

- [English home](README.md)
- [Implementación en castellano](../es/implementacion.md)
- [Bilingual index](../README.md)
