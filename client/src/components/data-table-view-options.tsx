import { ColumnsIcon } from '@phosphor-icons/react'
import type { RowData } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AppTable } from '@/lib/table-features'

interface DataTableViewOptionsProps<TData extends RowData> {
  table: AppTable<TData>
}

export function DataTableViewOptions<TData extends RowData>({
  table,
}: DataTableViewOptionsProps<TData>) {
  const columns = table

    .getAllColumns()

    // Every column that can be hidden is offered, including computed ones (mentor, roles,
    // chanting...) that have a label but no plain data field. Which start visible is still
    // decided by each column's defaultVisible.
    .filter(
      (column) =>
        column.getCanHide() &&
        (typeof column.accessorFn !== 'undefined' ||
          !!column.columnDef.meta?.label),
    )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            // On phones only the icon shows, so the label must name the button.
            aria-label="Columns"
          >
            <ColumnsIcon className="size-4" />
            <span className="max-sm:hidden">Columns</span>
          </Button>
        }
      />

      <DropdownMenuContent
        align="end"
        className="max-h-80 w-48 overflow-y-auto"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuCheckboxItem
            checked={table.getIsAllColumnsVisible()}
            onCheckedChange={(value) =>
              table.toggleAllColumnsVisible(Boolean(value))
            }
          >
            Select All
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator />

          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              className="capitalize"
              checked={column.getIsVisible()}
              onCheckedChange={(value) =>
                column.toggleVisibility(Boolean(value))
              }
            >
              {column.columnDef.meta?.label ?? column.id}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
