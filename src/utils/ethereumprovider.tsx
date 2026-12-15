import EthereumProvider from '@walletconnect/ethereum-provider'
import { useEffect, useState } from 'react'

import { DEFAULT_PUBLIC_RPC_LIST, IGNORED_CHAIN_IDS } from '~/constants/network'
import { WALLET_CONNECT_PROJECT_ID } from '~/constants/wallet-context'

import { useStore } from '~/stores'
import { WalletStore } from '~/stores/WalletStore'

export const getWalletConnectProviderDetail = (provider: EthereumProvider) => {
  return {
    info: {
      walletId: '',
      uuid: '',
      name: 'WalletConnect',
      icon: 'https://avatars.githubusercontent.com/u/37784886'
    },
    provider: provider
  }
}

// Every chain the app has an RPC for, so the WalletConnect session can switch to the chain of any transfer.
// Mainnet first: optionalChains needs at least one chain.
const WALLET_CONNECT_CHAIN_IDS: [number, ...number[]] = [
  1,
  ...[...DEFAULT_PUBLIC_RPC_LIST.keys()].filter(chainId => chainId !== 1 && !IGNORED_CHAIN_IDS.has(chainId))
]

export async function createProvider(showQr: boolean): Promise<EthereumProvider> {
  const provider = await EthereumProvider.init({
    projectId: WALLET_CONNECT_PROJECT_ID,
    showQrModal: showQr,
    optionalChains: WALLET_CONNECT_CHAIN_IDS,
    // Own Core, relayer and storage. Without a prefix this provider shares the global Core with the
    // Connected Dapps SignClient (WalletConnectSignClientStore), which then drops the relay subscription
    // for this session and wallet replies (signatures, rejections) never arrive.
    customStoragePrefix: 'external-wallet',
    metadata: {
      name: 'Sequence Recovery Wallet External Wallet',
      description: '',
      url: 'https://recovery.sequence.app',
      icons: []
    }
  })

  return provider
}

export function useWalletConnectProvider() {
  const [provider, setProvider] = useState<EthereumProvider | null>(null)

  const walletStore = useStore(WalletStore)
  const lastConnectedWalletInfo = walletStore.getLastConnectedExternalProviderInfo()

  useEffect(() => {
    async function initProvider() {
      const p = await createProvider(false)

      await p.enable()
      setProvider(p)
    }

    if (lastConnectedWalletInfo?.name === 'WalletConnect') {
      initProvider()
    }

    return () => {
      if (provider) {
        provider.disconnect()
      }
    }
  }, [])

  return provider
}
