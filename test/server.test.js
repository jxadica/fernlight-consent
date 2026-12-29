import { expect, it } from 'vitest'

it('can be imported and called without a browser (server rendering)', async () => {
  const core = await import('../src/core.js')
  await expect(core.init({})).resolves.toBeUndefined()
  expect(core.getServerState().marketing).toBe(false)
})
