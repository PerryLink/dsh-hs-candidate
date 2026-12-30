import type{Context}from'@deepseek-ai/cordis';import{createTools}from'./tools.js';import{openHs}from'./storage.js'
export const name='dsh-hs-candidate';export const inject=['tools','storageDomain']
export async function apply(ctx: Context): Promise<void> {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; uid?: number | null; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return
  const classifications = await openHs(ctx)
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return
  const registerTools = () => {
    const disposers = createTools({ classifications }).map((t) => ctx.tools.register(t))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-hs-candidate: tools')
  else registerTools()
}
