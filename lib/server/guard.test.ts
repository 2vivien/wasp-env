import { describe, expect, it } from 'vitest'
import { serverData } from './guard'

describe('chargement serveur', () => {
  it('distingue une valeur d’une panne', async () => {
    await expect(serverData(async () => 42)).resolves.toEqual({ ok: true, value: 42 })
    await expect(
      serverData(async () => {
        throw new Error('base indisponible')
      }),
    ).resolves.toEqual({ ok: false })
  })

  it('conserve une valeur nulle comme résultat valide', async () => {
    await expect(serverData(async () => null)).resolves.toEqual({ ok: true, value: null })
  })
})
