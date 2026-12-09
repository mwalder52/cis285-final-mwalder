import { fireEvent, render, screen } from '@testing-library/react'
import { ExpenseList } from './expense-list'

const mockUseInfiniteQuery = jest.fn()
const mockInvalidate = jest.fn()
const mockRefetch = jest.fn()

jest.mock('../../../../trpc/client', () => ({
  trpc: {
    useUtils: () => ({
      groups: { expenses: { invalidate: mockInvalidate } },
    }),
    groups: {
      expenses: {
        list: {
          useInfiniteQuery: (...args: unknown[]) =>
            mockUseInfiniteQuery(...args),
        },
      },
    },
  },
}))

jest.mock('../current-group-context', () => ({
  useCurrentGroup: () => ({
    groupId: 'group-1',
    group: { id: 'group-1', participants: [] },
  }),
}))

jest.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: () => (key: string) => key,
}))

jest.mock('use-debounce', () => ({
  useDebounce: (value: string) => [value],
}))

jest.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: jest.fn(), inView: false }),
}))

jest.mock('./expense-card', () => ({
  ExpenseCard: () => null,
}))

jest.mock('../../../../components/ui/search-bar', () => ({
  SearchBar: () => null,
}))

jest.mock('../../../../components/ui/skeleton', () => ({
  Skeleton: () => <div data-testid="skeleton" />,
}))

describe('ExpenseList query errors', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseInfiniteQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: mockRefetch,
      fetchNextPage: jest.fn(),
    })
  })

  it('shows an error instead of an endless loading skeleton when loading fails', () => {
    render(<ExpenseList />)

    expect(screen.getByRole('alert').textContent).toContain('loadError')
    expect(screen.queryByTestId('skeleton')).toBeNull()
  })

  it('lets the user retry a failed expenses query', () => {
    render(<ExpenseList />)

    fireEvent.click(screen.getByRole('button', { name: 'retry' }))
    expect(mockRefetch).toHaveBeenCalledTimes(1)
  })
})
