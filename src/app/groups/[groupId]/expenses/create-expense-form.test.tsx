import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { trpc } from '../../../../trpc/client'
import { CreateExpenseForm } from './create-expense-form'

const mockRandomId = jest.fn()
const mockMutateAsync = jest.fn()
const mockPush = jest.fn()
const mockInvalidateExpenses = jest.fn()
const mockInvalidateStats = jest.fn()

jest.mock('../../../../lib/random', () => ({
  randomId: () => mockRandomId(),
}))

jest.mock('../../../../trpc/client', () => ({
  trpc: {
    groups: {
      get: { useQuery: jest.fn() },
      expenses: { create: { useMutation: jest.fn() } },
    },
    categories: { list: { useQuery: jest.fn() } },
    useUtils: jest.fn(),
  },
}))

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

jest.mock('./expense-form', () => ({
  ExpenseForm: ({
    expenseId,
    onSubmit,
  }: {
    expenseId: string
    onSubmit: (values: never, participantId?: string) => Promise<void>
  }) => (
    <button
      data-testid="expense-id"
      onClick={() => {
        void onSubmit({} as never).catch(() => undefined)
      }}
    >
      {expenseId}
    </button>
  ),
}))

describe('CreateExpenseForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockRandomId
      .mockReset()
      .mockReturnValueOnce('initial-expense-id')
      .mockReturnValueOnce('fresh-expense-id')
    jest.mocked(trpc.groups.get.useQuery).mockReturnValue({
      data: { group: { id: 'group-1' } },
    } as never)
    jest.mocked(trpc.categories.list.useQuery).mockReturnValue({
      data: { categories: [] },
    } as never)
    jest.mocked(trpc.groups.expenses.create.useMutation).mockReturnValue({
      mutateAsync: mockMutateAsync,
    } as never)
    jest.mocked(trpc.useUtils).mockReturnValue({
      groups: {
        expenses: { invalidate: mockInvalidateExpenses },
        stats: { invalidate: mockInvalidateStats },
      },
    } as never)
    jest.mocked(useRouter).mockReturnValue({ push: mockPush } as never)
  })

  it('uses a fresh expense id after a successful create', async () => {
    mockMutateAsync.mockResolvedValue({ expenseId: 'initial-expense-id' })
    render(
      <CreateExpenseForm groupId="group-1" runtimeFeatureFlags={{} as never} />,
    )
    const idButton = screen.getByTestId('expense-id')

    expect(idButton.textContent).toBe('initial-expense-id')
    fireEvent.click(idButton)

    await waitFor(() => {
      expect(idButton.textContent).toBe('fresh-expense-id')
    })
    expect(mockMutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ expenseId: 'initial-expense-id' }),
    )
    expect(mockPush).toHaveBeenCalledWith('/groups/group-1')
  })

  it('uses a fresh expense id after a failed create attempt', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Create failed'))
    render(
      <CreateExpenseForm groupId="group-1" runtimeFeatureFlags={{} as never} />,
    )
    const idButton = screen.getByTestId('expense-id')

    fireEvent.click(idButton)

    await waitFor(() => {
      expect(idButton.textContent).toBe('fresh-expense-id')
    })
    expect(mockPush).not.toHaveBeenCalled()
  })
})
