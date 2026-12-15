import { Text, Collapsible, Card, GradientAvatar, Tooltip } from '@0xsequence/design-system'
import { ethers } from 'ethers'
import SendIcon from '~/assets/icons/send.svg'
import CoinIcon from '~/assets/icons/coin.svg'
import CollectionIcon from '~/assets/icons/collection.svg'
import { Address } from 'viem'
import { truncateAddress } from '~/utils/truncateAddress'
import { getNativeTokenInfo } from '~/utils/network'

type ParsedCall = {
       type: 'native' | 'erc20' | 'erc721' | 'erc1155' | 'unknown'
       recipient?: Address
       amount?: bigint
       tokenId?: bigint
       contractAddress?: Address
       decimals?: number
       symbol?: string
       description: string
}

type PayloadDetailsCollapsibleProps = {
       parsedCalls: ParsedCall[]
       tokenMetadata: Map<string, { decimals: number; symbol: string }>
       chainId: number
}

function PayloadDetailsCollapsible({ parsedCalls, tokenMetadata, chainId }: PayloadDetailsCollapsibleProps) {
       const nativeSymbol =
              getNativeTokenInfo(chainId as Parameters<typeof getNativeTokenInfo>[0])?.symbol ?? 'native tokens'
       return (
              <Collapsible label="Show details">
                     <div className='flex flex-col gap-1.5 mt-2'>
                            <div className='flex flex-row flex-wrap gap-1 items-center'>
                                   <img src={SendIcon} style={{ width: '16px', height: '16px' }} />
                                   <Text variant="small" fontWeight="medium" className='text-primary/80'>
                                          Transfers ({parsedCalls.length})
                                   </Text>
                            </div>
                            {parsedCalls.map((parsedCall, idx) => {
                                   const getTransferIcon = () => {
                                          if (parsedCall.type === 'native' || parsedCall.type === 'erc20') {
                                                 return CoinIcon
                                          }
                                          if (parsedCall.type === 'erc721' || parsedCall.type === 'erc1155') {
                                                 return CollectionIcon
                                          }
                                          return null
                                   }

                                   const getTransferTypeLabel = () => {
                                          switch (parsedCall.type) {
                                                 case 'native':
                                                        return 'Native Transfer'
                                                 case 'erc20': {
                                                        const symbol = tokenMetadata.get(parsedCall.contractAddress!)?.symbol
                                                        return symbol ? `${symbol} Transfer` : 'ERC20 Transfer'
                                                 }
                                                 case 'erc721':
                                                        return 'ERC721 NFT'
                                                 case 'erc1155':
                                                        return 'ERC1155 NFT'
                                                 default:
                                                        return 'Transfer'
                                          }
                                   }

                                   return (
                                          <Card
                                                 key={idx}
                                                 className='flex flex-col gap-1 p-2 bg-background-muted rounded-sm border border-border-normal'
                                          >
                                                 <div className='flex flex-row flex-wrap gap-2 items-center'>
                                                        {getTransferIcon() && (
                                                               <div className='p-1.5 bg-background-secondary rounded-sm flex items-center justify-center'>
                                                                      <img src={getTransferIcon()!} style={{ width: '20px', height: '20px' }} />
                                                               </div>
                                                        )}
                                                        <div className='flex flex-col gap-0.25 flex-1'>
                                                               <Text variant="small" fontWeight="bold" color="text100">
                                                                      {getTransferTypeLabel()}
                                                               </Text>
                                                               <Text variant="xsmall" color="text50">
                                                                      {parsedCall.description}
                                                               </Text>
                                                        </div>
                                                 </div>

                                                 <div className='h-0.5 bg-background-active' />

                                                 <div className='flex flex-col gap-1'>
                                                        {parsedCall.recipient && (
                                                               <div className='flex flex-col gap-1 sm:flex-row sm:items-center'>
                                                                      <div className='sm:min-w-20'>
                                                                             <Text variant="xsmall" fontWeight="medium" className='text-primary/50'>
                                                                                    Recipient:
                                                                             </Text>
                                                                      </div>
                                                                      <Tooltip message={parsedCall.recipient}>
                                                                             <div className='inline-flex items-center gap-1'>
                                                                                    <GradientAvatar address={parsedCall.recipient} size="xs" />
                                                                                    <Text
                                                                                           variant="xsmall"
                                                                                           style={{
                                                                                                  fontFamily: 'monospace',
                                                                                                  textDecoration: 'underline',
                                                                                                  cursor: 'pointer'
                                                                                           }}
                                                                                           className='text-primary/80'
                                                                                    >
                                                                                           {truncateAddress(parsedCall.recipient, 6, 4)}
                                                                                    </Text>
                                                                             </div>
                                                                      </Tooltip>
                                                               </div>
                                                        )}

                                                        {(parsedCall.type === 'native' || parsedCall.type === 'erc20') && parsedCall.amount !== undefined && (() => {
                                                               const decimals = parsedCall.type === 'native' ? 18 : tokenMetadata.get(parsedCall.contractAddress!)?.decimals ?? 18
                                                               const symbol = parsedCall.type === 'native' ? nativeSymbol : tokenMetadata.get(parsedCall.contractAddress!)?.symbol ?? 'tokens'

                                                               // Format the amount with proper decimal precision
                                                               const amountStr = parsedCall.amount.toString()
                                                               const formattedAmount = ethers.formatUnits(amountStr, decimals)

                                                               return (
                                                                      <div className='flex flex-col gap-1 sm:flex-row sm:items-center'>
                                                                             <div className='sm:min-w-20'>
                                                                                    <Text variant="xsmall" fontWeight="medium" className='text-primary/50'>
                                                                                           Amount:
                                                                                    </Text>
                                                                             </div>
                                                                             <Text variant="xsmall" fontWeight="semibold" className='text-primary/80'>
                                                                                    {formattedAmount} {symbol}
                                                                             </Text>
                                                                      </div>
                                                               )
                                                        })()}

                                                        {parsedCall.type === 'erc721' && parsedCall.tokenId !== undefined && (
                                                               <div className='flex flex-col gap-1 sm:flex-row sm:items-center'>
                                                                      <div className='sm:min-w-20'>
                                                                             <Text variant="xsmall" fontWeight="medium" className='text-primary/50'>
                                                                                    Token ID:
                                                                             </Text>
                                                                      </div>
                                                                      <Text variant="xsmall" fontWeight="semibold" className='text-primary/80'>
                                                                             #{parsedCall.tokenId.toString()}
                                                                      </Text>
                                                               </div>
                                                        )}

                                                        {parsedCall.type === 'erc1155' && parsedCall.tokenId !== undefined && (
                                                               <div className='flex flex-col gap-0.5'>
                                                                      <div className='flex flex-col gap-1 sm:flex-row sm:items-center'>
                                                                             <div className='sm:min-w-20'>
                                                                                    <Text variant="xsmall" fontWeight="medium" className='text-primary/50'>
                                                                                           Token ID:
                                                                                    </Text>
                                                                             </div>
                                                                             <Text variant="xsmall" fontWeight="semibold" className='text-primary/80'>
                                                                                    #{parsedCall.tokenId.toString()}
                                                                             </Text>
                                                                      </div>
                                                                      {parsedCall.amount !== undefined && (
                                                                             <div className='flex flex-col gap-1 sm:flex-row sm:items-center'>
                                                                                    <div className='sm:min-w-20'>
                                                                                          <Text variant="xsmall" fontWeight="medium" className='text-primary/50'>
                                                                                                 Quantity:
                                                                                          </Text>
                                                                                   </div>
                                                                                    <Text variant="xsmall" fontWeight="semibold" className='text-primary/80'>
                                                                                           {parsedCall.amount.toString()}
                                                                                    </Text>
                                                                             </div>
                                                                      )}
                                                               </div>
                                                        )}
                                                 </div>
                                          </Card>
                                   )
                            })}
                     </div>
              </Collapsible>
       )
}

export default PayloadDetailsCollapsible;
