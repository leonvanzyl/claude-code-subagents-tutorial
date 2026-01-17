# Testing and Verification Plan

## Overview

This document provides comprehensive testing and verification procedures for the Kanban to-do application. It covers phase-by-phase verification, end-to-end test scenarios, manual testing checklists, performance targets, troubleshooting guides, and deployment verification.

---

## 1. Phase-by-Phase Verification Checklist

### Phase 1: Project Setup Verification

#### Environment Setup
- [ ] Node.js version 18+ installed (`node --version`)
- [ ] npm or pnpm package manager available
- [ ] Git initialized in project directory

#### Next.js Project
- [ ] `npx create-next-app@latest` completed successfully
- [ ] App Router enabled (app/ directory exists)
- [ ] TypeScript configured (tsconfig.json present)
- [ ] Tailwind CSS installed and configured

#### Development Server
- [ ] `npm run dev` starts without errors
- [ ] Application accessible at http://localhost:3000
- [ ] Hot reload working (edit a file, see changes)
- [ ] No console errors in browser DevTools

#### Dependencies
- [ ] All required packages installed:
  ```bash
  npm ls @supabase/supabase-js
  npm ls @supabase/ssr
  npm ls @hello-pangea/dnd
  npm ls date-fns
  npm ls lucide-react
  npm ls uuid
  npm ls zod
  ```

#### Project Structure
- [ ] Directory structure matches specification:
  ```
  app/
  ├── (auth)/
  ├── api/
  ├── components/
  ├── hooks/
  ├── lib/
  ├── stores/
  └── types/
  ```

---

### Phase 2: Database & Auth Verification

#### Supabase Project
- [ ] Supabase project created at supabase.com
- [ ] Project URL and anon key obtained
- [ ] Environment variables set in `.env.local`:
  ```
  NEXT_PUBLIC_SUPABASE_URL=<your-url>
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-key>
  ```

#### Database Schema
- [ ] SQL migration executed without errors
- [ ] Tables created:
  ```sql
  SELECT table_name FROM information_schema.tables
  WHERE table_schema = 'public';
  -- Should show: todos, columns
  ```
- [ ] Columns table has default data (4 columns)
- [ ] RLS policies enabled on both tables

#### Row Level Security
- [ ] Test RLS with anonymous user (should fail):
  ```sql
  -- In Supabase SQL Editor (as anon)
  SELECT * FROM todos; -- Should return empty
  ```
- [ ] Test RLS with authenticated user (should succeed):
  ```sql
  -- After authentication
  SELECT * FROM todos WHERE user_id = auth.uid();
  ```

#### Authentication
- [ ] Supabase client created successfully
- [ ] Sign up flow works:
  - Navigate to /login
  - Enter email and password
  - Click sign up
  - Check for confirmation email (if enabled)
- [ ] Sign in flow works:
  - Enter credentials
  - Click sign in
  - Redirected to main app
  - User session persists on refresh
- [ ] Sign out flow works:
  - Click sign out
  - Session cleared
  - Redirected to login
- [ ] Auth callback route handles OAuth redirects

#### Middleware
- [ ] Protected routes redirect unauthenticated users
- [ ] Public routes accessible to all users
- [ ] Auth state refreshed on each request

---

### Phase 3: Storage Layer Verification

#### Types
- [ ] Todo interface matches specification
- [ ] Column interface matches specification
- [ ] TypeScript compiles without type errors

#### Local Storage Service
- [ ] `getLocalTodos()` returns array (empty initially)
- [ ] `saveLocalTodos()` persists to localStorage
- [ ] `getLocalColumns()` returns default columns
- [ ] `saveLocalColumns()` persists columns
- [ ] Data survives page refresh
- [ ] Data cleared on `clearLocalData()`

#### Test localStorage functions:
```javascript
// In browser console
localStorage.setItem('kanban-todos', JSON.stringify([{id: 'test'}]));
localStorage.getItem('kanban-todos'); // Should return the JSON
```

#### Supabase Service
- [ ] `fetchTodos()` retrieves user's todos
- [ ] `createTodo()` inserts and returns new todo
- [ ] `updateTodo()` modifies existing todo
- [ ] `deleteTodo()` removes todo
- [ ] `fetchColumns()` retrieves user's columns
- [ ] Error handling returns appropriate messages

#### Test Supabase functions:
```typescript
// In a test component
const todos = await fetchTodos();
console.log('Fetched todos:', todos);

const newTodo = await createTodo({ title: 'Test', columnId: 'todo' });
console.log('Created todo:', newTodo);
```

#### Sync Service
- [ ] `syncLocalToSupabase()` uploads local data
- [ ] Duplicate detection works (by title + createdAt)
- [ ] Local data cleared after successful sync
- [ ] Sync triggered on login

---

### Phase 4: Server Actions Verification

#### Todo Actions
- [ ] `createTodoAction` creates todo with all fields
- [ ] `updateTodoAction` updates specified fields only
- [ ] `deleteTodoAction` removes todo permanently
- [ ] `moveTodoAction` updates columnId and position
- [ ] `reorderTodosAction` updates multiple positions

#### Validation
- [ ] Empty title rejected with error message
- [ ] Title over 200 chars rejected
- [ ] Invalid columnId rejected
- [ ] Invalid priority value rejected
- [ ] Invalid date format rejected

#### Test validation:
```typescript
// Should fail
const result = await createTodoAction({ title: '', columnId: 'todo' });
console.log(result.error); // "Title is required"

// Should succeed
const result = await createTodoAction({ title: 'Valid', columnId: 'todo' });
console.log(result.data); // Todo object
```

#### Error Handling
- [ ] Database errors return user-friendly messages
- [ ] Auth errors trigger re-authentication
- [ ] Network errors handled gracefully
- [ ] Errors logged for debugging

---

### Phase 5: UI Components Verification

#### Button Component
- [ ] All variants render correctly (default, destructive, outline, ghost)
- [ ] All sizes render correctly (default, sm, lg, icon)
- [ ] Disabled state styled and non-interactive
- [ ] Loading state shows spinner
- [ ] Click events fire correctly

#### Input Component
- [ ] Text input accepts and displays value
- [ ] Placeholder text visible
- [ ] Error state shows red border
- [ ] Disabled state non-interactive
- [ ] Focus state shows ring

#### Card Component
- [ ] Card renders with proper shadow
- [ ] CardHeader, CardContent, CardFooter compose correctly
- [ ] Hover effects work (if implemented)

#### Dialog Component
- [ ] Opens on trigger click
- [ ] Closes on overlay click
- [ ] Closes on X button click
- [ ] Closes on Escape key
- [ ] Focus trapped inside dialog
- [ ] Scrollable content works

#### Select Component
- [ ] Opens dropdown on click
- [ ] Options display correctly
- [ ] Selection updates value
- [ ] Closes after selection
- [ ] Keyboard navigation works

#### Badge Component
- [ ] All variants render (default, secondary, destructive, outline)
- [ ] Text content displays

#### Calendar Component
- [ ] Current month displays
- [ ] Navigation between months works
- [ ] Date selection works
- [ ] Selected date highlighted
- [ ] Today highlighted differently

---

### Phase 6: Kanban Board Verification

#### Board Layout
- [ ] Four columns display (To Do, In Progress, Review, Done)
- [ ] Columns have correct headers and colors
- [ ] Columns scroll independently if content overflows
- [ ] Board fills available viewport height

#### Todo Cards
- [ ] All todo fields display:
  - Title
  - Description (truncated if long)
  - Due date with relative time
  - Priority badge
  - Column indicator
- [ ] Overdue todos show warning styling
- [ ] Due today todos show attention styling

#### Drag and Drop
- [ ] Cards can be picked up (drag started)
- [ ] Visual feedback during drag (opacity, shadow)
- [ ] Drop zones highlight on hover
- [ ] Card drops in new position
- [ ] Card drops in new column
- [ ] Position persists after drop
- [ ] Position survives page refresh

#### Test drag and drop:
1. Create 3 todos in "To Do" column
2. Drag middle todo to "In Progress"
3. Verify todo appears in new column
4. Refresh page
5. Verify todo still in "In Progress"

#### CRUD Operations
- [ ] Add todo button opens modal
- [ ] Create todo form validates input
- [ ] New todo appears in correct column
- [ ] Edit todo opens pre-filled modal
- [ ] Edit saves changes
- [ ] Delete todo shows confirmation
- [ ] Delete removes todo from board

---

### Phase 7: Calendar View Verification

#### Calendar Display
- [ ] Month grid displays correctly
- [ ] Day cells show correct dates
- [ ] Today highlighted
- [ ] Days with todos show indicators
- [ ] Todo count visible on each day

#### Navigation
- [ ] Previous month button works
- [ ] Next month button works
- [ ] Today button returns to current month
- [ ] Month/year header updates correctly

#### Day View
- [ ] Clicking day shows todos for that day
- [ ] Todos sorted by priority
- [ ] Todo cards show essential info
- [ ] Quick actions available (complete, edit)

#### Due Date Features
- [ ] Setting due date from calendar works
- [ ] Clearing due date works
- [ ] Todos without due date not shown in calendar
- [ ] Overdue styling appears on past dates

#### Test calendar:
1. Create todo with due date of tomorrow
2. Navigate to calendar view
3. Click on tomorrow's date
4. Verify todo appears
5. Change due date to next week
6. Navigate to next week
7. Verify todo moved

---

### Phase 8: Filtering Verification

#### Filter Controls
- [ ] Status filter dropdown works
- [ ] Priority filter dropdown works
- [ ] Due date filter dropdown works
- [ ] Search input filters by title
- [ ] Clear filters button resets all

#### Filter Combinations
- [ ] Single filter applies correctly
- [ ] Multiple filters combine with AND logic
- [ ] No results shows empty state message
- [ ] Filter state visible (active filter count)

#### Filter Persistence
- [ ] Filters persist during session
- [ ] Filters apply to both board and calendar
- [ ] URL updates with filter params (optional)

#### Test filtering:
1. Create todos with various priorities
2. Apply "High" priority filter
3. Verify only high priority todos shown
4. Add status filter "To Do"
5. Verify combination works
6. Clear filters
7. Verify all todos shown

---

### Phase 9: Keyboard Navigation Verification

#### Global Shortcuts
- [ ] `n` opens new todo modal
- [ ] `?` shows keyboard shortcuts help
- [ ] `1-4` switches to columns (focus)
- [ ] `/` focuses search input
- [ ] `Escape` closes modals/menus

#### Board Navigation
- [ ] `Tab` moves through interactive elements
- [ ] `Arrow keys` navigate between cards
- [ ] `Enter` opens card for editing
- [ ] `Delete` triggers delete confirmation
- [ ] `Space` toggles card selection

#### Drag and Drop Keyboard
- [ ] `Space` picks up focused card
- [ ] `Arrow Left/Right` moves between columns
- [ ] `Arrow Up/Down` changes position
- [ ] `Space` drops card
- [ ] `Escape` cancels drag

#### Modal Navigation
- [ ] `Tab` cycles through form fields
- [ ] `Enter` submits form
- [ ] `Escape` closes modal
- [ ] Focus returns to trigger after close

#### Test keyboard navigation:
1. Press `n` to open new todo modal
2. Tab through form fields
3. Press Escape to close
4. Use arrow keys to navigate cards
5. Press Space to pick up card
6. Use arrows to move
7. Press Space to drop

---

## 2. End-to-End Test Scenarios

### Scenario 1: Guest User Flow (localStorage)

**Objective**: Verify complete functionality without authentication

```
1. Open app in incognito window (no existing data)
2. Verify app loads with empty board
3. Create first todo:
   - Click "Add Todo" button
   - Enter title: "Test Todo 1"
   - Set priority: High
   - Set due date: Tomorrow
   - Click Save
4. Verify todo appears in "To Do" column
5. Create two more todos with different priorities
6. Drag todo to "In Progress" column
7. Verify position saved (refresh page)
8. Complete a todo (move to Done)
9. Delete a todo
10. Open calendar view
11. Verify todos with due dates appear
12. Apply priority filter
13. Verify filter works correctly
14. Close browser and reopen
15. Verify all data persisted in localStorage
```

**Expected Results**:
- All CRUD operations work
- Drag and drop functions correctly
- Data persists across sessions
- Calendar view shows due dates
- Filters apply correctly

---

### Scenario 2: Authenticated User Flow (Database)

**Objective**: Verify database-backed functionality

```
1. Navigate to /login
2. Create new account:
   - Enter email: test@example.com
   - Enter password: TestPassword123!
   - Click Sign Up
3. Verify redirect to main app
4. Verify user menu shows email
5. Create todo (same steps as Scenario 1)
6. Verify todo saved to database:
   - Open Supabase dashboard
   - Check todos table
   - Verify record exists with correct user_id
7. Sign out
8. Sign back in
9. Verify todos loaded from database
10. Perform all CRUD operations
11. Verify changes reflect in database
12. Test on different device/browser
13. Sign in with same account
14. Verify data synced across devices
```

**Expected Results**:
- Authentication flow works
- Data persists in database
- Data syncs across devices
- RLS prevents unauthorized access

---

### Scenario 3: Sync on Login Flow

**Objective**: Verify local-to-cloud sync functionality

```
1. Use app as guest (create 3 todos)
2. Note the todo titles and states
3. Create account or sign in
4. Observe sync prompt/notification
5. Confirm sync action
6. Verify local todos uploaded to database:
   - Check Supabase todos table
   - Verify all 3 todos present
   - Verify correct user_id assigned
7. Verify localStorage cleared
8. Sign out
9. Verify local data gone
10. Sign back in
11. Verify synced todos still available
12. Test conflict scenario:
    - Sign out
    - Create todos as guest
    - Modify synced todos in another browser
    - Sign back in
    - Verify merge behavior
```

**Expected Results**:
- Local data syncs on login
- No data loss during sync
- Duplicates handled correctly
- Conflicts resolved appropriately

---

### Scenario 4: Drag and Drop Operations

**Objective**: Verify all drag-and-drop edge cases

```
1. Create 5 todos in "To Do" column
2. Test within-column reorder:
   - Drag todo 3 to position 1
   - Verify order: 3, 1, 2, 4, 5
   - Refresh and verify persistence
3. Test cross-column move:
   - Drag todo from "To Do" to "In Progress"
   - Verify column change
   - Verify position in new column
4. Test drop at specific position:
   - Add todos to "In Progress"
   - Drag from "To Do" to middle of "In Progress"
   - Verify insertion at correct position
5. Test cancel drag:
   - Start dragging
   - Press Escape
   - Verify todo returns to original position
6. Test rapid operations:
   - Quickly drag multiple todos
   - Verify all positions correct
7. Test empty column drop:
   - Move all todos out of a column
   - Drag todo to empty column
   - Verify drop works
```

**Expected Results**:
- Reordering within columns works
- Moving between columns works
- Position persistence works
- Cancel restores original state
- Rapid operations don't cause errors

---

### Scenario 5: Calendar Navigation

**Objective**: Verify calendar view functionality

```
1. Create todos with various due dates:
   - Today
   - Tomorrow
   - Next week
   - Last week (overdue)
   - No due date
2. Navigate to calendar view
3. Verify current month displays
4. Verify today's date highlighted
5. Verify todo indicators on correct dates
6. Click date with todos:
   - Verify todo list appears
   - Verify todos sorted correctly
7. Navigate to previous month:
   - Click previous button
   - Verify month changes
   - Verify correct dates display
8. Navigate to next month:
   - Click next button
   - Verify month changes
9. Click "Today" button:
   - Verify returns to current month
10. Test overdue date:
    - Verify past due todos show warning
11. Test date without todos:
    - Click empty date
    - Verify empty state message
```

**Expected Results**:
- Calendar displays correctly
- Navigation works smoothly
- Todo indicators accurate
- Day view shows correct todos
- Overdue styling appears

---

### Scenario 6: Filter Application

**Objective**: Verify filter functionality

```
1. Create test data set:
   - 2 High priority in "To Do"
   - 2 Medium priority in "In Progress"
   - 2 Low priority in "Done"
   - 1 due today
   - 1 due this week
   - 1 overdue
2. Test status filter:
   - Select "To Do"
   - Verify only "To Do" todos shown
   - Count should be 2
3. Test priority filter:
   - Select "High"
   - Verify only high priority shown
4. Test due date filter:
   - Select "Overdue"
   - Verify only overdue todo shown
5. Test combined filters:
   - Status: "To Do" + Priority: "High"
   - Verify intersection shown
6. Test search:
   - Type unique word from todo title
   - Verify matching todo(s) shown
7. Test no results:
   - Apply impossible filter combination
   - Verify empty state message
8. Test clear filters:
   - Click clear button
   - Verify all todos shown
```

**Expected Results**:
- Each filter works independently
- Filters combine correctly
- Search filters by title
- Empty state handles no results
- Clear resets all filters

---

### Scenario 7: Keyboard-Only Navigation

**Objective**: Verify app is fully keyboard accessible

```
1. Start at top of page (no mouse)
2. Tab through header elements:
   - Logo/home link
   - Navigation items
   - User menu
3. Tab to Kanban board:
   - Verify column headers focusable
   - Verify todo cards focusable
4. Navigate cards with arrows:
   - Down arrow to next card
   - Up arrow to previous card
   - Right arrow to next column
   - Left arrow to previous column
5. Open todo modal with Enter:
   - Focus on card
   - Press Enter
   - Verify modal opens
6. Navigate modal with Tab:
   - Title input
   - Description textarea
   - Priority select
   - Due date picker
   - Save button
   - Cancel button
7. Close modal with Escape
8. Perform drag operation:
   - Focus on card
   - Press Space to pick up
   - Use arrows to move
   - Press Space to drop
9. Test global shortcuts:
   - Press 'n' for new todo
   - Press '?' for help
   - Press '/' to search
10. Verify focus indicators visible throughout
```

**Expected Results**:
- All elements reachable via keyboard
- Focus indicators always visible
- Shortcuts work as documented
- Modals trap focus correctly
- Drag-drop works with keyboard

---

### Scenario 8: Overdue Detection

**Objective**: Verify overdue todo handling

```
1. Create todo with due date in past:
   - Set due date to yesterday
   - Save todo
2. Verify overdue styling:
   - Red/warning border or badge
   - "Overdue" or "Past due" indicator
3. Create todo due today:
   - Set due date to today
   - Verify "Due today" styling (different from overdue)
4. Move overdue todo to "Done":
   - Verify overdue styling changes/removes
5. Test timezone handling:
   - Check behavior at midnight boundary
   - Verify due dates display in local time
6. Test calendar overdue display:
   - Navigate to calendar
   - Verify past dates show overdue indicator
7. Test filter for overdue:
   - Apply "Overdue" filter
   - Verify only overdue todos shown
```

**Expected Results**:
- Overdue todos clearly indicated
- Due today handled separately
- Completed overdue todos handled
- Timezone-consistent behavior
- Overdue filter works correctly

---

## 3. Manual Testing Checklist

### Responsive Design Testing

#### Mobile (320px - 480px)
- [ ] Kanban board scrolls horizontally
- [ ] Single column visible with swipe navigation
- [ ] Touch targets minimum 44x44px
- [ ] Modal takes full screen
- [ ] Form inputs not obscured by keyboard
- [ ] Calendar fits in viewport
- [ ] Text readable without zoom
- [ ] No horizontal scroll on main content

#### Tablet (481px - 1024px)
- [ ] Two columns visible simultaneously
- [ ] Drag and drop works with touch
- [ ] Modal centered with backdrop
- [ ] Calendar shows full month
- [ ] Side panel layouts work
- [ ] Portrait and landscape orientations

#### Desktop (1025px+)
- [ ] All four columns visible
- [ ] Optimal use of screen space
- [ ] Hover states work
- [ ] Right-click context menus (if implemented)
- [ ] Multi-window support
- [ ] Large screen optimization

### Dark Mode Testing

#### Visual Verification
- [ ] Toggle switch/button works
- [ ] Background colors appropriate (not pure black)
- [ ] Text contrast sufficient (WCAG AA)
- [ ] Borders and dividers visible
- [ ] Priority badges readable
- [ ] Calendar dates visible
- [ ] Form inputs styled correctly
- [ ] Focus rings visible
- [ ] Shadows adjusted for dark mode
- [ ] Images/icons visible

#### Consistency
- [ ] All components have dark variants
- [ ] No "flash" of light mode on load
- [ ] System preference detection works
- [ ] Preference persists across sessions
- [ ] Modals have dark backgrounds
- [ ] Dropdowns styled correctly

### Accessibility Testing

#### Screen Reader Testing (NVDA/VoiceOver)
- [ ] Page title announced
- [ ] Headings hierarchy logical (h1 > h2 > h3)
- [ ] All images have alt text
- [ ] Form labels associated with inputs
- [ ] Error messages announced
- [ ] Live regions for dynamic content
- [ ] Dialog announces when opened
- [ ] Button purposes clear
- [ ] Links describe destination
- [ ] Tables have headers (if used)

#### Keyboard-Only Testing
- [ ] All interactive elements focusable
- [ ] Focus order logical
- [ ] Focus visible at all times
- [ ] No keyboard traps
- [ ] Skip links provided (if long navigation)
- [ ] Modals trap focus while open
- [ ] Escape closes modals
- [ ] Enter activates buttons
- [ ] Space activates checkboxes

#### Visual Accessibility
- [ ] Color contrast ratio 4.5:1 minimum
- [ ] Information not conveyed by color alone
- [ ] Text resizable to 200% without loss
- [ ] Focus indicators high contrast
- [ ] No seizure-inducing animations
- [ ] Reduced motion respected

### Cross-Browser Testing

#### Chrome (Latest)
- [ ] All features functional
- [ ] Performance acceptable
- [ ] DevTools show no errors
- [ ] Extensions don't conflict

#### Firefox (Latest)
- [ ] All features functional
- [ ] CSS renders correctly
- [ ] Drag and drop works
- [ ] localStorage works

#### Safari (Latest)
- [ ] All features functional
- [ ] Date picker works
- [ ] Touch events work (iOS)
- [ ] Safe area insets respected (notch)

#### Edge (Latest)
- [ ] All features functional
- [ ] No Chromium-specific issues
- [ ] Performance comparable to Chrome

#### Test Matrix

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Drag & Drop | ✓ | ✓ | ✓ | ✓ |
| LocalStorage | ✓ | ✓ | ✓ | ✓ |
| Date Picker | ✓ | ✓ | ✓ | ✓ |
| Animations | ✓ | ✓ | ✓ | ✓ |
| Dark Mode | ✓ | ✓ | ✓ | ✓ |
| Auth Flow | ✓ | ✓ | ✓ | ✓ |

---

## 4. Performance Testing

### Lighthouse Targets

#### Performance (Target: >90)
- [ ] First Contentful Paint < 1.8s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Total Blocking Time < 200ms
- [ ] Cumulative Layout Shift < 0.1
- [ ] Speed Index < 3.4s

#### Accessibility (Target: >95)
- [ ] Color contrast passing
- [ ] ARIA attributes correct
- [ ] Form labels present
- [ ] Image alt text present
- [ ] Document has title

#### Best Practices (Target: >90)
- [ ] HTTPS used
- [ ] No console errors
- [ ] No deprecated APIs
- [ ] Correct aspect ratios
- [ ] Safe password inputs

#### SEO (Target: >90)
- [ ] Meta description present
- [ ] Title element present
- [ ] Valid robots.txt
- [ ] Crawlable links

### Bundle Size Targets

#### Total Bundle (Target: <150KB gzipped)
- [ ] JavaScript: < 100KB gzipped
- [ ] CSS: < 30KB gzipped
- [ ] Fonts: < 20KB (or system fonts)

#### Check bundle size:
```bash
npm run build
# Review output sizes
# Use webpack-bundle-analyzer for details
```

#### Key Dependencies Size Check
```
@hello-pangea/dnd: ~35KB gzipped
date-fns: ~10KB (tree-shaken)
@supabase/supabase-js: ~15KB gzipped
lucide-react: ~2KB per icon (tree-shaken)
```

### Load Time Targets

#### First Contentful Paint (FCP)
- [ ] Target: < 1.5s
- [ ] Mobile: < 2.0s
- [ ] Slow 3G: < 4.0s

#### Time to Interactive (TTI)
- [ ] Target: < 3.0s
- [ ] Mobile: < 4.0s
- [ ] Slow 3G: < 6.0s

#### Largest Contentful Paint (LCP)
- [ ] Target: < 2.5s
- [ ] Mobile: < 3.0s

#### Cumulative Layout Shift (CLS)
- [ ] Target: < 0.1
- [ ] No layout shifts after load

### Performance Testing Tools

```bash
# Lighthouse CLI
npm install -g lighthouse
lighthouse http://localhost:3000 --view

# Web Vitals
# Add to app:
import { getCLS, getFID, getLCP } from 'web-vitals';
getCLS(console.log);
getFID(console.log);
getLCP(console.log);

# Bundle analysis
npm install --save-dev @next/bundle-analyzer
# Add to next.config.js and run:
ANALYZE=true npm run build
```

---

## 5. Common Issues & Troubleshooting

### Database Connection Issues

#### Symptom: "Failed to fetch" or "Network Error"
**Causes & Solutions**:
1. **Incorrect environment variables**
   ```bash
   # Verify .env.local
   echo $NEXT_PUBLIC_SUPABASE_URL
   echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```
   - Ensure no trailing slashes in URL
   - Ensure key is the anon key, not service role

2. **CORS issues**
   - Check Supabase dashboard > Settings > API
   - Verify allowed origins include localhost:3000

3. **Database paused**
   - Free tier Supabase pauses after inactivity
   - Go to dashboard and resume project

4. **Network/firewall blocking**
   - Test from different network
   - Check corporate firewall rules

#### Symptom: "Invalid API key"
**Solutions**:
- Regenerate API key in Supabase dashboard
- Ensure using anon key for client-side
- Check for copy-paste errors (whitespace)

---

### Auth Session Issues

#### Symptom: User logged out unexpectedly
**Causes & Solutions**:
1. **Cookie configuration**
   ```typescript
   // Verify cookie settings in middleware
   const supabase = createServerClient(
     url,
     key,
     {
       cookies: {
         // Ensure proper cookie handling
       }
     }
   )
   ```

2. **Session refresh failing**
   - Check middleware refreshes session
   - Verify auth callback route exists

3. **Multiple tabs conflict**
   - Implement proper session sync
   - Use Supabase auth helpers

#### Symptom: Redirect loop on login
**Solutions**:
```typescript
// Check middleware matcher
export const config = {
  matcher: [
    // Exclude auth routes from protection
    '/((?!_next/static|_next/image|favicon.ico|login|auth).*)',
  ],
}
```

#### Symptom: OAuth callback failing
**Solutions**:
- Verify callback URL in Supabase auth settings
- Check redirect URL matches exactly
- Ensure auth/callback route handles properly

---

### Sync Conflicts

#### Symptom: Duplicate todos after sync
**Causes & Solutions**:
1. **Duplicate detection failing**
   ```typescript
   // Improve duplicate check
   const isDuplicate = existingTodos.some(
     existing =>
       existing.title === local.title &&
       Math.abs(new Date(existing.createdAt).getTime() -
                new Date(local.createdAt).getTime()) < 1000
   );
   ```

2. **Race condition during sync**
   - Add loading state during sync
   - Prevent user actions during sync
   - Use transaction for atomic operations

#### Symptom: Data loss during sync
**Solutions**:
- Always backup local data before sync
- Implement retry logic
- Log sync operations for debugging
```typescript
const syncWithBackup = async () => {
  const backup = localStorage.getItem('kanban-todos');
  try {
    await syncLocalToSupabase();
  } catch (error) {
    // Restore backup on failure
    localStorage.setItem('kanban-todos', backup);
    throw error;
  }
};
```

#### Symptom: Merge conflicts
**Solutions**:
- Implement conflict resolution UI
- Use "last write wins" for simple resolution
- Track modification timestamps

---

### Drag-Drop Edge Cases

#### Symptom: Drop not registering
**Causes & Solutions**:
1. **Droppable area too small**
   ```tsx
   <Droppable droppableId={column.id}>
     {(provided) => (
       <div
         ref={provided.innerRef}
         {...provided.droppableProps}
         style={{ minHeight: '100px' }} // Ensure droppable area
       >
   ```

2. **React 18 Strict Mode issues**
   ```tsx
   // Disable strict mode for @hello-pangea/dnd
   // Or use resetServerContext
   import { resetServerContext } from '@hello-pangea/dnd';
   ```

#### Symptom: Visual glitches during drag
**Solutions**:
```css
/* Prevent text selection during drag */
[data-rbd-draggable-context-id] {
  user-select: none;
}

/* Smooth transitions */
[data-rbd-draggable-id] {
  transition: transform 0.2s ease;
}
```

#### Symptom: Position not persisting
**Solutions**:
```typescript
// Ensure position updates saved
const onDragEnd = async (result) => {
  // Update local state immediately
  setTodos(reorderedTodos);

  // Persist to storage
  if (isAuthenticated) {
    await reorderTodosAction(reorderedTodos);
  } else {
    saveLocalTodos(reorderedTodos);
  }
};
```

---

### Timezone Issues with Due Dates

#### Symptom: Due dates showing wrong day
**Causes & Solutions**:
1. **UTC vs Local conversion**
   ```typescript
   // Store in UTC, display in local
   const displayDate = new Date(todo.dueDate);
   // Use date-fns for consistent formatting
   import { format, parseISO } from 'date-fns';
   const formatted = format(parseISO(todo.dueDate), 'PPP');
   ```

2. **Date-only storage**
   ```typescript
   // Store dates without time component
   const dateOnly = dueDate.toISOString().split('T')[0];
   ```

#### Symptom: Overdue detection incorrect
**Solutions**:
```typescript
// Compare dates without time
const isOverdue = (dueDate: string): boolean => {
  const due = new Date(dueDate);
  const today = new Date();

  // Set to start of day for comparison
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return due < today;
};
```

#### Symptom: Calendar shows wrong month
**Solutions**:
```typescript
// Use date-fns for consistent date math
import { startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

const getDaysInMonth = (date: Date) => {
  return eachDayOfInterval({
    start: startOfMonth(date),
    end: endOfMonth(date)
  });
};
```

---

## 6. Deployment Checklist

### Environment Variables

#### Required Variables
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key (server-side only)
```

#### Verification Steps
- [ ] All required variables set in production environment
- [ ] Variables not committed to git (check .gitignore)
- [ ] Production values different from development
- [ ] No secrets in NEXT_PUBLIC_ variables
- [ ] Variables accessible in deployment platform (Vercel, etc.)

#### Platform-Specific Setup

**Vercel**:
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
```

**Netlify**:
- Dashboard > Site settings > Build & deploy > Environment

**Docker**:
```dockerfile
ENV NEXT_PUBLIC_SUPABASE_URL=value
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=value
```

---

### Database Migrations

#### Pre-Deployment
- [ ] All migrations tested locally
- [ ] Migration scripts idempotent (safe to re-run)
- [ ] Backup production database before migration
- [ ] Migration order documented

#### Migration Execution
```bash
# Option 1: Supabase CLI
supabase db push

# Option 2: Direct SQL execution
# Run in Supabase SQL Editor
```

#### Post-Migration Verification
- [ ] All tables created
- [ ] RLS policies active
- [ ] Indexes created
- [ ] Default data inserted (columns)
- [ ] Test query works:
  ```sql
  SELECT * FROM todos LIMIT 1;
  SELECT * FROM columns ORDER BY position;
  ```

---

### Build Verification

#### Build Command
```bash
npm run build
```

#### Expected Output
- [ ] Build completes without errors
- [ ] No TypeScript errors
- [ ] No ESLint errors (or warnings acceptable)
- [ ] Bundle size within targets
- [ ] All pages pre-rendered (or correctly marked dynamic)

#### Build Checks
```bash
# Check for build errors
npm run build 2>&1 | grep -i error

# Check bundle size
ls -la .next/static/chunks/*.js

# Check for type errors
npx tsc --noEmit
```

#### Static Export (if needed)
```bash
npm run build && npm run export
# Verify out/ directory contains all pages
```

---

### Smoke Tests

#### Critical Path Tests
Execute immediately after deployment:

1. **App Loads**
   - [ ] Navigate to production URL
   - [ ] Page loads without errors
   - [ ] No console errors
   - [ ] Correct title displays

2. **Auth Flow**
   - [ ] Login page accessible
   - [ ] Sign up works
   - [ ] Sign in works
   - [ ] Sign out works
   - [ ] Protected routes redirect

3. **Data Operations**
   - [ ] Create todo works
   - [ ] Read todos works
   - [ ] Update todo works
   - [ ] Delete todo works
   - [ ] Data persists on refresh

4. **Core Features**
   - [ ] Drag and drop works
   - [ ] Calendar view loads
   - [ ] Filters work
   - [ ] Search works

5. **Guest Mode**
   - [ ] App works without login
   - [ ] LocalStorage persistence works
   - [ ] Sync prompt appears on login

#### Smoke Test Script
```bash
#!/bin/bash
# smoke-test.sh

BASE_URL="https://your-app.vercel.app"

# Check homepage loads
curl -s -o /dev/null -w "%{http_code}" $BASE_URL | grep -q "200" && echo "✓ Homepage loads" || echo "✗ Homepage failed"

# Check login page
curl -s -o /dev/null -w "%{http_code}" $BASE_URL/login | grep -q "200" && echo "✓ Login page loads" || echo "✗ Login page failed"

# Check API health (if implemented)
curl -s $BASE_URL/api/health | grep -q "ok" && echo "✓ API healthy" || echo "✗ API failed"

echo "Smoke tests complete"
```

---

### Post-Deployment Monitoring

#### Immediate (First Hour)
- [ ] Monitor error tracking (Sentry, etc.)
- [ ] Check server logs for errors
- [ ] Verify analytics tracking
- [ ] Test from multiple locations (VPN/proxy)

#### Short-Term (First Day)
- [ ] Monitor performance metrics
- [ ] Check database query performance
- [ ] Review user feedback channels
- [ ] Verify email notifications (if applicable)

#### Ongoing
- [ ] Set up uptime monitoring
- [ ] Configure alerting thresholds
- [ ] Schedule regular backup verification
- [ ] Plan for scaling if needed

---

## Summary

This testing and verification plan ensures the Kanban to-do application is:

1. **Functional**: All features work as specified
2. **Reliable**: Data persists correctly across sessions and devices
3. **Accessible**: Usable by all users regardless of ability
4. **Performant**: Meets load time and bundle size targets
5. **Deployable**: Ready for production with proper configuration

Execute each section's checklist during the appropriate development phase. Address any failures before proceeding to the next phase. Maintain this document as a living reference throughout the project lifecycle.
