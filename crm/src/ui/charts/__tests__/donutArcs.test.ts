import { describe, expect, it } from 'vitest'
import { donutArcs } from '../chartGeometry'

describe('donutArcs', () => {
  it('produces a complete ring with continuous segment offsets', () => {
    expect(donutArcs([1, 3])).toEqual([
      { length: 25, offset: 0 },
      { length: 75, offset: 25 },
    ])
  })
  it('does not divide by zero for empty data or draw negative values', () => {
    expect(donutArcs([])).toEqual([])
    expect(donutArcs([0, -2])).toEqual([
      { length: 0, offset: 0 },
      { length: 0, offset: 0 },
    ])
    expect(donutArcs([-2, 4])).toEqual([
      { length: 0, offset: 0 },
      { length: 100, offset: 0 },
    ])
  })
})
