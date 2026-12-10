import type { RowData } from '@tanstack/react-table'
import { flexRender } from '@tanstack/react-table'
import {
  type ReactNode,
  type RefObject,
  type UIEvent,
  useLayoutEffect,
  useRef,
} from 'react'
import { createPortal } from 'react-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AppColumn, AppRow, AppTable } from '@/lib/table-features'
import { cn } from '@/lib/utils'
import { DataTableViewOptions } from '@/components/data-table-view-options'

const SKELETON_ROW_COUNT = 8
const LOAD_MORE_THRESHOLD = 200
// Below this the table would be a sliver: it keeps the old height and the page scrolls.
const MIN_FITTED_HEIGHT = 320

/**
 * Makes a list's scroll box end at the bottom of the page's scrolling area (the dashboard's
 * <main>, less its bottom padding), so the table scrolls and the page doesn't. A fixed
 * `100vh - 18rem` guessed what sits above the table; pages with tabs and a toolbar (the
 * notice board) came out a little taller than the screen. Re-measured whenever the page or
 * the window changes size. A table far down a long page keeps the fixed height.
 */
function useFitToPage(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const box = ref.current
    const main = box?.closest('main')
    // Only a <main> that scrolls itself (an app shell) can be fitted to; on a page that
    // scrolls as a whole the table keeps its fixed height.
    if (!box || !main || !/auto|scroll/.test(getComputedStyle(main).overflowY)) return
    const fitHeight = () => {
      const top =
        box.getBoundingClientRect().top -
        main.getBoundingClientRect().top +
        main.scrollTop
      const bottomPadding = Number.parseFloat(
        getComputedStyle(main).paddingBottom,
      )
      const room = Math.floor(main.clientHeight - top - bottomPadding)
      box.style.maxHeight = room >= MIN_FITTED_HEIGHT ? `${room}px` : ''
    }
    fitHeight()
    const observer = new ResizeObserver(fitHeight)
    observer.observe(main)
    // What sits above the table (tabs, filter badges, a description) can change height.
    if (main.firstElementChild) observer.observe(main.firstElementChild)
    return () => observer.disconnect()
  }, [ref])
}

type DataTableProps<TData extends RowData> = {
  table: AppTable<TData>
  isLoading: boolean
  // How many rows exist on the server; the count shows "loaded of total".
  totalCount: number
  // Infinite scroll: more rows load as the list nears its end.
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  fetchNextPage?: () => void
  // The search bar and buttons above the table.
  toolbar?: ReactNode
  // Page tabs, left of the count. Hidden on phones (the same choice goes in the filters
  // drawer there).
  tabs?: ReactNode
  // Shown in place of the tabs on tables that have none.
  description?: ReactNode
  // The export button. Shown next to Columns, or moved into `actionsSlot` when given.
  actions?: ReactNode
  // A node in the page's toolbar (from `useSlot`) to move `actions` into, beside the add
  // button.
  actionsSlot?: HTMLElement | null
  // The FiltersDrawer, just left of Columns.
  filters?: ReactNode
  emptyMessage?: string
  onRowClick?: (row: AppRow<TData>) => void
}

/**
 * The list pattern from Masterji: toolbar, tabs, the "loaded of total" count with Columns, then a
 * scrolling table with a sticky header, server-side sort arrows, skeleton rows while loading and
 * infinite scroll. It draws; it never fetches. Build the table with `useTable`
 * (`appTableFeatures`, manualSorting), feed it rows from an infinite query, and pass it in.
 * The guide on the docs page shows the server function, the query and the table together.
 */
export function DataTable<TData extends RowData>({
  table,
  isLoading,
  totalCount,
  hasNextPage = false,
  isFetchingNextPage = false,
  fetchNextPage,
  toolbar,
  tabs,
  description,
  actions,
  actionsSlot,
  filters,
  emptyMessage = 'Nothing to show here.',
  onRowClick,
}: DataTableProps<TData>) {
  const rows = table.getRowModel().rows
  const leafColumns = table.getVisibleLeafColumns()
  const scrollBox = useRef<HTMLDivElement>(null)
  useFitToPage(scrollBox)

  function handleTableScroll(event: UIEvent<HTMLDivElement>) {
    const element = event.currentTarget
    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight

    if (
      distanceFromBottom <= LOAD_MORE_THRESHOLD &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage?.()
    }
  }

  return (
    <div className="grid max-w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      {toolbar && <div className="min-w-0">{toolbar}</div>}
      <div className="flex min-w-0 items-center justify-between gap-4">
        {/* Tabs, or the description when there are none, share the row with the count and
            buttons. Phones show only the count and buttons. */}
        <div className="hidden min-w-0 flex-1 sm:flex sm:items-center">
          {tabs ??
            (description && (
              <p className="text-muted-foreground text-sm">{description}</p>
            ))}
        </div>

        <div className="flex shrink-0 items-center gap-4 max-sm:w-full max-sm:justify-between">
          <span
            aria-live="polite"
            className={cn(
              'text-muted-foreground text-sm whitespace-nowrap tabular-nums',
              isFetchingNextPage && 'animate-pulse',
            )}
          >
            {rows.length} of {totalCount}
          </span>

          <div className="flex items-center gap-2">
            {actions &&
              (actionsSlot ? createPortal(actions, actionsSlot) : actions)}
            {filters}
            <DataTableViewOptions table={table} />
          </div>
        </div>
      </div>

      <div
        data-slot="data-table-scroll"
        ref={scrollBox}
        className={cn(
          'relative max-w-full min-w-0',
          'max-h-[calc(100vh-18rem)] overflow-auto',
          '**:data-[slot=table-container]:overflow-visible',
        )}
        onScroll={handleTableScroll}
      >
        <Table className="w-max min-w-full table-auto">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="hover:bg-sidebar-accent border-none"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      'bg-sidebar-accent sticky top-0 z-20',
                      header.column.getCanSort() &&
                        'cursor-pointer select-none',
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {header.column.getCanSort() && (
                        <SortArrow direction={header.column.getIsSorted()} />
                      )}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: SKELETON_ROW_COUNT }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholder rows have no identity
                <SkeletonRow key={`skeleton-${i}`} leafColumns={leafColumns} />
              ))
            ) : rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    'hover:bg-muted/50 border-b-0 border-dashed',
                    onRowClick && 'cursor-pointer',
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={leafColumns.length}
                  className="text-muted-foreground h-24 text-center"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}

            {isFetchingNextPage && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={leafColumns.length} className="py-4">
                  <div className="flex justify-center">
                    <Spinner className="text-muted-foreground size-4" />
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function SortArrow({ direction }: { direction: false | 'asc' | 'desc' }) {
  return (
    <span className="text-muted-foreground">
      {direction === 'asc' ? (
        '↑'
      ) : direction === 'desc' ? (
        '↓'
      ) : (
        <span className="opacity-30">↕</span>
      )}
    </span>
  )
}

function SkeletonRow<TData extends RowData>({
  leafColumns,
}: {
  leafColumns: AppColumn<TData>[]
}) {
  return (
    <TableRow className="border-b-0 hover:bg-transparent">
      {leafColumns.map((column) => (
        <TableCell key={column.id}>
          <Skeleton className="h-4 w-full min-w-16" />
        </TableCell>
      ))}
    </TableRow>
  )
}
