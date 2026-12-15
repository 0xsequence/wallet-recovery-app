import { Alert, Button, Spinner, Text } from '@0xsequence/design-system'

export type SendActionsProps = {
  isWaitingForSignature: boolean
  isRejected: boolean
  insufficientBalance: boolean
  isDisabled: boolean
  connectedWalletName: string
  onCancel: () => void
  onRecover: () => void
}

export function SendActions({
  isWaitingForSignature,
  isRejected,
  isDisabled,
  connectedWalletName,
  onCancel,
  onRecover
}: SendActionsProps) {
  return (
    <div className="flex flex-col gap-2 p-6 pt-0 transition-all duration-300">
      <div className="flex flex-row items-center justify-end gap-2">
        {/* Kept enabled while waiting: a wallet may never answer the request (e.g. a rejection that WalletConnect never relays). */}
        <Button size="md" shape="square" onClick={onCancel}>
          Cancel
        </Button>

        <Button
          variant="primary"
          size="md"
          shape="square"
          disabled={isDisabled}
          onClick={onRecover}
          className="transition-all duration-300"
        >
          {isWaitingForSignature ? (
            <div className="flex flex-row items-center gap-2">
              <Spinner />
              <Text>Continue with {connectedWalletName}</Text>
            </div>
          ) : (
            'Recover'
          )}
        </Button>
      </div>

      {isRejected && <Alert.Helper variant="info" title="You need to sign the transaction to proceed" />}
    </div>
  )
}
