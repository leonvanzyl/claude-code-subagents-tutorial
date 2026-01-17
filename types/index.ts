// types/index.ts

// Core todo types
export type {
  Todo,
  LocalTodo,
  TodoStatus,
  TodoPriority,
  TodoCategory,
  CreateTodoInput,
  UpdateTodoInput,
  TodoFilters,
  TodosByStatus,
  SyncResult,
} from './todo';

export { DEFAULT_FILTERS } from './todo';

// Date types
export type {
  CalendarViewMode,
  DateRange,
  CalendarDay,
  CalendarWeek,
  CalendarMonth,
} from './date';

// Filter types
export type {
  FilterState,
  FilterContextValue,
  FilterChip,
  UseFiltersOptions,
  FilterUrlParams
} from './filters';

// Keyboard types
export type { KeyboardNavState, KeyboardShortcut, FocusTarget } from './keyboard';

// UI types
export type { ModalState, DragState, Toast } from './ui';

// Utility types
export type {
  PartialNullable,
  ArrayElement,
  RequireKeys,
  NonNullableFields,
} from './utils';

export { assertNever, isDefined, typedKeys, typedEntries } from './utils';
