import type {
  Cell,
  Column,
  ColumnDef,
  Row,
  RowData,
  Table,
} from '@tanstack/react-table'
import {
  columnVisibilityFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'

/**
 * What every list's table can do: show/hide columns and sort. Sorting is done by the server
 * (`manualSorting`), so no client row models are registered. Pass it to `useTable` as `features`;
 * add a feature here only when a table needs it.
 */
export const appTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
})

export type AppTableFeatures = typeof appTableFeatures

// The v9 table types with the app's features filled in.
export type AppTable<TData extends RowData> = Table<AppTableFeatures, TData>
export type AppRow<TData extends RowData> = Row<AppTableFeatures, TData>
export type AppColumn<TData extends RowData, TValue = unknown> = Column<
  AppTableFeatures,
  TData,
  TValue
>
export type AppCell<TData extends RowData, TValue = unknown> = Cell<
  AppTableFeatures,
  TData,
  TValue
>
// biome-ignore lint/suspicious/noExplicitAny: a column list mixes value types, as in v8's ColumnDef<TData>
export type AppColumnDef<TData extends RowData, TValue = any> = ColumnDef<
  AppTableFeatures,
  TData,
  TValue
>

// What the DataTable reads from a column's `meta`: the name shown in the Columns menu.
declare module '@tanstack/react-table' {
  // biome-ignore lint/correctness/noUnusedVariables: the parameters must match the library's
  interface ColumnMeta<TFeatures, TData extends RowData, TValue> {
    label?: string
  }
}
