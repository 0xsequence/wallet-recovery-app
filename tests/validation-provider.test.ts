import { ChainId } from '@0xsequence/network'
import { ethers } from 'ethers'
import { createValidationProviderResolver } from '../src/utils/validation-provider.js'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message)
  }
}

async function main() {
  const resolve = createValidationProviderResolver([
    { chainId: ChainId.MAINNET, rpcUrl: 'https://ethereum.invalid', disabled: false },
    { chainId: 137, rpcUrl: 'https://polygon.invalid', disabled: false }
  ])

  const mainnet = resolve(0n)
  const polygon = resolve(137n)
  assert(mainnet instanceof ethers.JsonRpcProvider, 'chain id 0 should map to mainnet')
  assert(polygon instanceof ethers.JsonRpcProvider, 'the recorded chain should resolve independently of the recovery target')
  assert(mainnet !== polygon, 'each recorded chain should have its own provider')

  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => {
    throw new Error('provider resolution attempted network I/O')
  }
  try {
    assert((await mainnet.getNetwork()).chainId === BigInt(ChainId.MAINNET), 'chain id 0 should use Ethereum mainnet')
    assert((await polygon.getNetwork()).chainId === 137n, 'Polygon record should use Polygon provider when another target is selected')
  } finally {
    globalThis.fetch = originalFetch
  }

  const disabledMainnet = createValidationProviderResolver([
    { chainId: ChainId.MAINNET, rpcUrl: 'https://ethereum.invalid', disabled: true }
  ])
  assert(disabledMainnet(0n) === undefined, 'disabled mainnet should leave the candidate unchecked')

  const missingNetwork = createValidationProviderResolver([])
  assert(missingNetwork(0n) === undefined, 'missing mainnet should leave the candidate unchecked')

  const ambiguousNetwork = createValidationProviderResolver([
    { chainId: ChainId.MAINNET, rpcUrl: 'https://ethereum-a.invalid', disabled: false },
    { chainId: ChainId.MAINNET, rpcUrl: 'https://ethereum-b.invalid', disabled: false }
  ])
  assert(ambiguousNetwork(0n) === undefined, 'conflicting active RPCs should not select an arbitrary provider')

  const unsafeChainId = createValidationProviderResolver([
    { chainId: Number.MAX_SAFE_INTEGER, rpcUrl: 'https://large-chain.invalid', disabled: false }
  ])
  assert(unsafeChainId(9007199254740993n) === undefined, 'unrepresentable chain ids should not select a rounded network')

  console.log('validation provider resolver offline checks passed')
}

main().catch(error => {
  console.error('validation provider resolver offline checks failed')
  throw error
})
