import { useRef, useState } from 'react'
import { useObservable } from 'micro-observables'
import { useStore } from '~/stores'
import { WalletStore } from '~/stores/WalletStore'

type SendFormState = {
  amount: string | undefined
  toAddress: string | undefined
  sendToExternalWallet: boolean
  isSendingToExternalWallet: boolean
  // The connected account changed since the user last saw it; submission must wait for confirmRecipientChange
  isRecipientChangePending: boolean
  setAmount: (amount: string | undefined) => void
  setToAddress: (address: string | undefined) => void
  setSendToExternalWallet: (value: boolean) => void
  confirmRecipientChange: () => void
}

const sameAddress = (a: string | undefined, b: string | undefined) => (a ?? '').toLowerCase() === (b ?? '').toLowerCase()

/**
 * Hook to manage send form state and external wallet address syncing.
 *
 * While "send to connected external wallet" is checked, the recipient follows the currently connected account.
 * When unchecked, the recipient is the address the user typed. While `locked` (a request is with the wallet or
 * already signed), the recipient is frozen at its value when the lock started.
 */
export function useSendForm(
  defaultAmount?: string,
  defaultToAddress?: string,
  { locked = false }: { locked?: boolean } = {}
): SendFormState {
  const walletStore = useStore(WalletStore)
  const selectedExternalWalletAddress = useObservable(walletStore.selectedExternalWalletAddress)

  const [amount, setAmount] = useState<string | undefined>(defaultAmount)
  const [typedToAddress, setTypedToAddress] = useState<string | undefined>(defaultToAddress)
  const [sendToExternalWallet, setSendToExternalWalletState] = useState(true)
  // The connected address the user has seen in the disabled field
  const [confirmedExternalAddress, setConfirmedExternalAddress] = useState<string | undefined>(() =>
    walletStore.selectedExternalWalletAddress.get()
  )

  const liveToAddress = sendToExternalWallet ? selectedExternalWalletAddress : typedToAddress

  const frozenToAddress = useRef(liveToAddress)
  if (!locked) {
    frozenToAddress.current = liveToAddress
  }
  const toAddress = locked ? frozenToAddress.current : liveToAddress

  const isRecipientChangePending =
    sendToExternalWallet && !locked && !sameAddress(selectedExternalWalletAddress, confirmedExternalAddress)

  // Check if the address matches the external wallet address (case-insensitive)
  const isSendingToExternalWallet =
    !!toAddress && !!selectedExternalWalletAddress && sameAddress(toAddress, selectedExternalWalletAddress)

  const setSendToExternalWallet = (value: boolean) => {
    const externalWalletAddress = walletStore.selectedExternalWalletAddress.get()
    if (value) {
      // Checking the box is an explicit choice of the address it shows
      setConfirmedExternalAddress(externalWalletAddress)
    } else if (!isRecipientChangePending) {
      // Start editing from the address that was shown
      setTypedToAddress(externalWalletAddress)
    }
    // Unchecking while an account change is unconfirmed must not accept the new account: the field falls back to
    // what the user last typed, or stays empty
    setSendToExternalWalletState(value)
  }

  const confirmRecipientChange = () => {
    setConfirmedExternalAddress(walletStore.selectedExternalWalletAddress.get())
  }

  return {
    amount,
    toAddress,
    sendToExternalWallet,
    isSendingToExternalWallet,
    isRecipientChangePending,
    setAmount,
    setToAddress: setTypedToAddress,
    setSendToExternalWallet,
    confirmRecipientChange
  }
}
