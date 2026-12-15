import { Alert, Button } from '@0xsequence/design-system'

export type RecipientChangedNoticeProps = {
  address: string | undefined
  onConfirm: () => void
}

export function RecipientChangedNotice({ address, onConfirm }: RecipientChangedNoticeProps) {
  return (
    <div className="flex flex-col gap-2">
      <Alert.Helper
        variant="warning"
        title="Connected wallet changed"
        description={
          address
            ? 'The recipient above is now the newly connected account. Confirm it before recovering.'
            : 'No external wallet account is connected.'
        }
      />
      {address && (
        <div className="flex flex-row justify-end">
          <Button size="sm" shape="square" onClick={onConfirm}>
            Use new address
          </Button>
        </div>
      )}
    </div>
  )
}
