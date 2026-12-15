import { ChainId, NetworkConfig } from '@0xsequence/network'
import { ethers } from 'ethers'

type ValidationNetwork = Pick<NetworkConfig, 'chainId' | 'disabled' | 'rpcUrl'>

/**
 * Resolve a read-only provider for the chain recorded on a saved signature. Chain id 0 marks an older
 * no-chain-id signature and is checked on Ethereum mainnet, regardless of the recovery target chain.
 * Disabled or ambiguous network mappings remain unchecked so the wallet can validate the candidate on-chain.
 */
export function createValidationProviderResolver(networks: readonly ValidationNetwork[]) {
  const providers = new Map<number, ethers.JsonRpcProvider>()

  return (recordedChainId: bigint): ethers.Provider | undefined => {
    const chainId = recordedChainId === 0n ? ChainId.MAINNET : Number(recordedChainId)
    if (!Number.isSafeInteger(chainId) || chainId <= 0) {
      return undefined
    }

    const candidates = networks.filter(network => network.chainId === chainId && !network.disabled && network.rpcUrl)
    const rpcUrls = new Set(candidates.map(network => network.rpcUrl))
    if (candidates.length === 0 || rpcUrls.size !== 1) {
      return undefined
    }

    let provider = providers.get(chainId)
    if (!provider) {
      provider = new ethers.JsonRpcProvider(candidates[0].rpcUrl, chainId, { staticNetwork: true })
      providers.set(chainId, provider)
    }
    return provider
  }
}
