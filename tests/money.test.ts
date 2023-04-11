import { describe, it, expect } from 'vitest'
import { formatTL, round2 } from '@/utils/money'

describe('money', () => {
  it('TL formatlar', () => {
    expect(formatTL(1234.5)).toBe('₺1.234,50')
  })

  it('iki haneye yuvarlar', () => {
    expect(round2(10.555)).toBe(10.56)
    expect(round2(3.14159)).toBe(3.14)
  })
})
