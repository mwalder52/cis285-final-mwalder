import { expenseFormSchema } from './schemas'

function byAmountExpense(amount: string, shares: string[]) {
  return {
    expenseDate: new Date('2026-09-01'),
    title: 'Dinner',
    amount,
    paidBy: 'a',
    splitMode: 'BY_AMOUNT',
    saveDefaultSplittingOptions: false,
    isReimbursement: false,
    paidFor: shares.map((shares, i) => ({ participant: `p${i}`, shares })),
  }
}

function issueMessages(input: unknown): string[] {
  const result = expenseFormSchema.safeParse(input)
  return result.success ? [] : result.error.issues.map((i) => i.message)
}

function tagsExpense(tags?: string[]) {
  return {
    expenseDate: new Date('2026-09-01'),
    title: 'Dinner',
    amount: '100',
    paidBy: 'a',
    splitMode: 'EVENLY',
    saveDefaultSplittingOptions: false,
    isReimbursement: false,
    paidFor: [{ participant: 'p1', shares: '1' }],
    tags,
  }
}

describe('expenseFormSchema, split by amount', () => {
  it('accepts amounts that add up to the expense amount', () => {
    expect(
      issueMessages(
        byAmountExpense('524.34', [
          '110.11',
          '209.74',
          '104.87',
          '89.14',
          '10.48',
        ]),
      ),
    ).toEqual([])
  })

  it('rejects amounts one cent off', () => {
    expect(
      issueMessages(
        byAmountExpense('524.34', [
          '110.11',
          '209.74',
          '104.87',
          '89.14',
          '10.49',
        ]),
      ),
    ).toEqual(['amountSum'])
  })

  it('sums amounts typed with a decimal comma', () => {
    expect(
      issueMessages(byAmountExpense('100', ['50', '30', '20,00'])),
    ).toEqual([])
  })

  it('reports an emptied amount instead of throwing on it', () => {
    expect(issueMessages(byAmountExpense('100', ['60', '']))).toEqual([
      'noZeroShares',
      'amountSum',
    ])
  })
})

describe('expenseFormSchema tags', () => {
  it('defaults tags to an empty list and trims submitted values', () => {
    expect(expenseFormSchema.parse(tagsExpense()).tags).toEqual([])
    expect(
      expenseFormSchema.parse(tagsExpense([' Trip ', 'Work'])).tags,
    ).toEqual(['Trip', 'Work'])
  })

  it('rejects empty and case-insensitive duplicate tags after trimming', () => {
    expect(issueMessages(tagsExpense(['  ']))).toContain('tagRequired')
    expect(issueMessages(tagsExpense(['Trip', ' trip ']))).toContain(
      'tagDuplicate',
    )
  })

  it('enforces the tag count and per-tag character limits', () => {
    expect(
      issueMessages(tagsExpense(Array.from({ length: 11 }, (_, i) => `T${i}`))),
    ).toContain('tagMaxCount')
    expect(issueMessages(tagsExpense(['T'.repeat(31)]))).toContain(
      'tagMaxLength',
    )
  })
})
