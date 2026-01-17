# Kanban To-Do App - Implementation Overview

## Document Index

| Document | Description |
|----------|-------------|
| `00-overview.md` | This file - project overview and architecture |
| `01-project-setup.md` | Dependencies, environment variables, configuration |
| `02-database-schema.md` | Complete Drizzle ORM schema definitions |
| `03-authentication.md` | Better Auth setup and authentication flows |
| `04-storage-layer.md` | Dual storage abstraction (localStorage/database) |
| `05-api-and-actions.md` | Server actions and API specifications |
| `06-types-and-constants.md` | TypeScript types, enums, and constants |
| `07-ui-components.md` | Reusable UI component specifications |
| `08-kanban-board.md` | Kanban board implementation details |
| `09-calendar-view.md` | Calendar view implementation details |
| `10-filtering-system.md` | Filtering architecture and implementation |
| `11-keyboard-navigation.md` | Keyboard shortcuts and focus management |
| `12-styling-guide.md` | Neo-Brutalism design system extensions |
| `13-testing-verification.md` | Testing strategy and verification checklist |

---

## Project Summary

**Application**: Kanban-style to-do list with calendar view
**Framework**: Next.js 16.1.1 with React 19.2.3
**Styling**: Tailwind CSS v4 with Neo-Brutalism design
**Authentication**: Better Auth with email/password
**Database**: PostgreSQL with Drizzle ORM
**State Management**: React Context + URL state for filters

---

## Core Features

### 1. Kanban Board
- Three columns: To-Do, In Progress, Completed
- Drag-and-drop cards between columns
- Visual card states (default, hover, dragging, focused, overdue)
- Clear all completed todos functionality

### 2. Todo Properties
- Title (required)
- Description (optional)
- Priority: low, medium, high
- Category: work, personal, health, finance, other
- Due date (optional)
- Status: todo, in-progress, completed

### 3. Dual Storage Strategy
- **Guest users**: Todos stored in browser localStorage
- **Authenticated users**: Todos stored in PostgreSQL database
- **Sync on login**: localStorage data migrates to database when user signs in

### 4. Calendar View
- Toggle between daily, weekly, and monthly views
- Todos displayed on their due dates
- Navigation between dates/periods
- Integrated with filtering system

### 5. Filtering System
- Filter by category (multi-select)
- Filter by priority (multi-select)
- Show overdue only toggle
- URL-based state for shareability

### 6. Keyboard Navigation
- Simple single-key shortcuts (no Shift+key combinations)
- Full navigation without mouse
- Visual focus indicators
- Help modal showing all shortcuts

### 7. Overdue Indication
- Special styling for past-due todos
- Red-tinted background
- Pulsing animation for urgent items

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js App Router                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ (auth)      │  │ (kanban)    │  │ api/auth/[...all]       │  │
│  │ - sign-in   │  │ - layout    │  │ Better Auth Handler     │  │
│  │ - sign-up   │  │ - board     │  └─────────────────────────┘  │
│  └─────────────┘  │ - calendar  │                               │
│                   └─────────────┘                               │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                      Server Actions Layer                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ app/actions/todos.ts                                         ││
│  │ - createTodo, updateTodo, deleteTodo, updateTodoStatus      ││
│  │ - clearCompletedTodos, getTodos, getTodosByDateRange        ││
│  │ - syncTodosAction                                            ││
│  └─────────────────────────────────────────────────────────────┘│
├─────────────────────────────────────────────────────────────────┤
│                     Storage Abstraction Layer                    │
│  ┌───────────────────┐              ┌───────────────────────┐   │
│  │ LocalTodoStorage  │              │ DatabaseTodoStorage   │   │
│  │ (localStorage)    │◄────────────►│ (Drizzle + PostgreSQL)│   │
│  │ Guest users       │   Factory    │ Authenticated users   │   │
│  └───────────────────┘              └───────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│                    ┌─────────────────┐                          │
│                    │ TodoStorage     │                          │
│                    │ Interface       │                          │
│                    └─────────────────┘                          │
├─────────────────────────────────────────────────────────────────┤
│                        Database Layer                            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Drizzle ORM                                                  ││
│  │ - user, session, account, verification (Better Auth)        ││
│  │ - todos (application data)                                   ││
│  └─────────────────────────────────────────────────────────────┘│
│                              │                                   │
│                              ▼                                   │
│                    ┌─────────────────┐                          │
│                    │ PostgreSQL      │                          │
│                    └─────────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

```
components/
├── ui/                          # Reusable base components
│   ├── Button.tsx               # Neo-Brutalism styled button
│   ├── Modal.tsx                # Accessible modal dialog
│   ├── Badge.tsx                # Priority/category badges
│   ├── Toggle.tsx               # Segmented toggle control
│   ├── Select.tsx               # Styled dropdown select
│   └── IconButton.tsx           # Icon-only action buttons
│
├── auth/                        # Authentication components
│   ├── SignInForm.tsx           # Email sign-in form
│   ├── SignUpForm.tsx           # Email sign-up form
│   └── UserMenu.tsx             # User avatar + dropdown menu
│
├── kanban/                      # Kanban board components
│   ├── KanbanBoard.tsx          # Main container + keyboard context
│   ├── KanbanColumn.tsx         # Column (To-Do/In Progress/Done)
│   ├── KanbanCard.tsx           # Individual todo card
│   ├── TaskForm.tsx             # Create/edit todo form
│   ├── AddTaskButton.tsx        # "+ Add Task" button
│   └── ClearCompletedButton.tsx # Clear completed action
│
├── calendar/                    # Calendar view components
│   ├── CalendarView.tsx         # Main calendar container
│   ├── CalendarHeader.tsx       # Navigation + view toggle
│   ├── MonthView.tsx            # Monthly grid layout
│   ├── WeekView.tsx             # Weekly layout
│   ├── DayView.tsx              # Daily layout with hours
│   ├── DayCell.tsx              # Individual day cell
│   └── CalendarTodoItem.tsx     # Todo displayed in calendar
│
├── filters/                     # Filtering components
│   ├── FilterBar.tsx            # Main filter container
│   ├── CategoryFilter.tsx       # Category multi-select
│   ├── PriorityFilter.tsx       # Priority multi-select
│   └── FilterChips.tsx          # Active filter pills
│
└── providers/                   # Context providers
    ├── TodoProvider.tsx         # Todo state context
    ├── FilterProvider.tsx       # Filter state context
    ├── KeyboardProvider.tsx     # Keyboard navigation context
    └── SyncProvider.tsx         # LocalStorage sync on login
```

---

## Route Structure

```
app/
├── layout.tsx                   # Root layout (fonts, providers)
├── page.tsx                     # Redirect to /board
├── globals.css                  # Global styles + Neo-Brutalism
│
├── api/
│   └── auth/
│       └── [...all]/
│           └── route.ts         # Better Auth API handler
│
├── actions/
│   └── todos.ts                 # Server actions for CRUD
│
├── (auth)/                      # Auth route group (no layout sharing)
│   ├── sign-in/
│   │   └── page.tsx
│   └── sign-up/
│       └── page.tsx
│
└── (kanban)/                    # Main app route group
    ├── layout.tsx               # Shared layout: nav, filters, providers
    ├── board/
    │   └── page.tsx             # Kanban board view
    └── calendar/
        └── page.tsx             # Calendar view
```

---

## State Management Strategy

### 1. Todo State (React Context)
- Managed via `TodoProvider`
- Uses `useReducer` for predictable updates
- Actions: ADD_TODO, UPDATE_TODO, DELETE_TODO, MOVE_TODO, CLEAR_COMPLETED, SET_TODOS

### 2. Filter State (URL Parameters)
- Stored in URL search params for shareability
- Managed via `useFilters` hook with `useSearchParams`
- Persists across page navigation and browser refresh

### 3. Keyboard Focus State (React Context)
- Managed via `KeyboardProvider`
- Tracks: focused column index, focused card index, navigation mode
- Provides focus movement functions to child components

### 4. Calendar State (Component + URL)
- Current date and view mode stored in URL
- Local state for UI interactions (hover, selection)

---

## Data Flow

### Creating a Todo (Guest User)
```
1. User fills TaskForm → clicks Submit
2. Form calls createTodo(input)
3. LocalTodoStorage.create(input)
4. Generate UUID, add timestamps
5. Save to localStorage
6. Update TodoContext state
7. UI re-renders with new card
```

### Creating a Todo (Authenticated User)
```
1. User fills TaskForm → clicks Submit
2. Form calls createTodo server action
3. Server action checks session
4. DatabaseTodoStorage.create(input)
5. Drizzle INSERT into todos table
6. revalidatePath('/') triggers re-fetch
7. UI re-renders with new card
```

### Syncing on Login
```
1. User signs in successfully
2. SyncProvider detects session change
3. Read todos from localStorage
4. Call syncTodosAction server action
5. Server: read existing synced IDs
6. Server: filter out already-synced todos
7. Server: batch INSERT new todos
8. Client: clear localStorage
9. Client: fetch fresh data from server
```

---

## Implementation Phases

### Phase 1: Project Setup (Est. tasks: 5)
- Install dependencies
- Configure environment variables
- Set up Drizzle config
- Create database connection

### Phase 2: Database & Auth (Est. tasks: 8)
- Define database schema
- Generate Better Auth tables
- Run migrations
- Set up Better Auth server config
- Set up Better Auth client
- Create auth API route
- Build sign-in page
- Build sign-up page

### Phase 3: Storage Layer (Est. tasks: 6)
- Define TypeScript types
- Create storage interface
- Implement localStorage storage
- Implement database storage
- Create storage factory
- Implement sync logic

### Phase 4: Server Actions (Est. tasks: 7)
- Create todo action
- Update todo action
- Delete todo action
- Update status action
- Clear completed action
- Get todos action
- Get by date range action

### Phase 5: UI Foundation (Est. tasks: 6)
- Button component
- Modal component
- Badge component
- Toggle component
- Select component
- Extend globals.css

### Phase 6: Kanban Board (Est. tasks: 8)
- KanbanCard component
- KanbanColumn component
- KanbanBoard component
- TaskForm component
- AddTaskButton component
- ClearCompletedButton component
- Drag and drop logic
- Board page

### Phase 7: Calendar View (Est. tasks: 9)
- Date utilities
- CalendarTodoItem component
- DayCell component
- MonthView component
- WeekView component
- DayView component
- CalendarHeader component
- CalendarView component
- Calendar page

### Phase 8: Filtering (Est. tasks: 5)
- Filter utilities
- useFilters hook
- CategoryFilter component
- PriorityFilter component
- FilterBar component

### Phase 9: Keyboard Navigation (Est. tasks: 4)
- useKanbanKeyboard hook
- KeyboardProvider context
- Shortcuts help modal
- Integrate with components

### Phase 10: Polish & Testing (Est. tasks: 6)
- Responsive design fixes
- Accessibility audit
- End-to-end testing
- Performance optimization
- Error handling
- Documentation

---

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Drag & Drop | Native HTML5 API | No extra bundle size; sufficient for 3-column board |
| Date Library | Native Date + utilities | Minimal footprint; can add date-fns later if needed |
| State Management | React Context | Built-in; sufficient complexity for this app |
| Form Handling | Native forms | React 19 form actions; no extra library needed |
| Styling | Tailwind + CSS classes | Design system already established; consistent patterns |
| Icons | Inline SVG | No icon library dependency; exact control |
| ID Generation | crypto.randomUUID() | Built-in; UUID v4 standard |
| URL State | URLSearchParams | Native; works with Next.js App Router |

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 15+
- Edge 90+

Required features:
- CSS Container Queries (for responsive cards)
- crypto.randomUUID()
- localStorage
- Native drag and drop
- URL/URLSearchParams

---

## Performance Targets

- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Performance Score: > 90
- Bundle size (JS): < 150KB gzipped

---

## Security Considerations

1. **Authentication**: Better Auth handles session management securely
2. **Authorization**: Server actions verify session before database operations
3. **Data Isolation**: Users can only access their own todos (userId filter)
4. **XSS Prevention**: React's JSX escaping + no dangerouslySetInnerHTML
5. **CSRF Protection**: Better Auth includes CSRF tokens
6. **Input Validation**: Zod schemas validate all inputs on server
