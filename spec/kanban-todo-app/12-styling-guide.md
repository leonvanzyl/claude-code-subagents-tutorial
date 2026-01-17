# Neo-Brutalism Design System Extension - Styling Guide

## Overview

This document specifies the additional CSS styles to extend the existing Neo-Brutalism design system for the Kanban to-do application. These styles should be appended to the existing `globals.css` file.

## Prerequisites

The existing `globals.css` already contains:
- Base CSS custom properties (colors, borders, shadows)
- `.btn-brutal`, `.card-brutal`, `.link-brutal` classes
- Dark mode support via `prefers-color-scheme`
- Basic focus states and utility classes

---

## 1. Column Styles

### CSS Custom Properties for Columns

```css
:root {
  /* Column Background Colors */
  --column-todo: #fef3c7;        /* amber-100 */
  --column-in-progress: #dbeafe; /* blue-100 */
  --column-completed: #d1fae5;   /* green-100 */

  /* Drop Zone States */
  --drop-zone-active: rgba(78, 205, 196, 0.3);
  --drop-zone-invalid: rgba(255, 107, 107, 0.2);
}

@media (prefers-color-scheme: dark) {
  :root {
    --column-todo: #78350f;        /* amber-900 */
    --column-in-progress: #1e3a5f; /* blue-900 */
    --column-completed: #064e3b;   /* green-900 */
    --drop-zone-active: rgba(78, 205, 196, 0.4);
    --drop-zone-invalid: rgba(255, 107, 107, 0.3);
  }
}
```

### Column Base Class

```css
/* Kanban Column Styles */
.column-brutal {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.column-brutal-todo {
  background-color: var(--column-todo);
}

.column-brutal-in-progress {
  background-color: var(--column-in-progress);
}

.column-brutal-completed {
  background-color: var(--column-completed);
}

/* Column Header */
.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: var(--border-width) solid var(--border-color);
  margin-bottom: 0.5rem;
}

.column-title {
  font-size: 1.125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.column-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.75rem;
  height: 1.75rem;
  padding: 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  background-color: var(--foreground);
  color: var(--background);
  border: 2px solid var(--border-color);
}

/* Drop Zone States */
.column-brutal.drop-zone-active {
  background-color: var(--drop-zone-active);
  box-shadow: 0 0 0 4px var(--secondary), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

.column-brutal.drop-zone-invalid {
  background-color: var(--drop-zone-invalid);
  box-shadow: 0 0 0 4px var(--primary), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

.column-brutal.drop-zone-over {
  transform: scale(1.02);
}
```

---

## 2. Card Styles

### Kanban Card Component

```css
/* Kanban Card Styles */
.card-kanban {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
  cursor: grab;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
  position: relative;
}

/* Card Hover State */
.card-kanban:hover {
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

/* Card Dragging State */
.card-kanban.dragging {
  cursor: grabbing;
  transform: rotate(3deg) scale(1.05);
  box-shadow: 8px 8px 0 var(--shadow-color);
  opacity: 0.9;
  z-index: 1000;
}

/* Card Keyboard Focus State */
.card-kanban:focus-visible,
.card-kanban.keyboard-focused {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

/* Card Selected State (for keyboard navigation) */
.card-kanban.selected {
  outline: 4px solid var(--accent-blue);
  outline-offset: 2px;
}

/* Card Active/Pressed State */
.card-kanban:active:not(.dragging) {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

/* Card Title */
.card-kanban-title {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  line-height: 1.3;
}

/* Card Description */
.card-kanban-description {
  font-size: 0.875rem;
  color: var(--foreground);
  opacity: 0.8;
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

/* Card Meta Information */
.card-kanban-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 2px dashed var(--border-color);
}

/* Card Due Date */
.card-kanban-due-date {
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
```

### Overdue Card Styling

```css
/* Overdue Card Styles */
:root {
  --overdue-bg: #fee2e2;           /* red-100 */
  --overdue-border: #dc2626;       /* red-600 */
  --overdue-bg-dark: #450a0a;      /* red-950 */
}

@media (prefers-color-scheme: dark) {
  :root {
    --overdue-bg: var(--overdue-bg-dark);
    --overdue-border: #f87171;     /* red-400 */
  }
}

.card-kanban.overdue {
  background-color: var(--overdue-bg);
  border-left: 6px solid var(--overdue-border);
  animation: pulse-overdue 2s ease-in-out infinite;
}

.card-kanban.overdue .card-kanban-due-date {
  color: var(--overdue-border);
  font-weight: 800;
}

/* Overdue indicator icon */
.card-kanban.overdue::before {
  content: "!";
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background-color: var(--overdue-border);
  color: white;
  font-weight: 900;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--border-color);
}

/* Due Soon Warning (within 24 hours) */
.card-kanban.due-soon {
  border-left: 6px solid var(--accent-yellow);
}

.card-kanban.due-soon .card-kanban-due-date {
  color: #b45309; /* amber-700 */
  font-weight: 700;
}
```

---

## 3. Badge Styles

### Priority Badges

```css
/* Badge Base Styles */
.badge-brutal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.625rem;
  font-size: 0.6875rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 2px solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

/* Priority Badges */
.badge-priority-low {
  background-color: #93c5fd; /* blue-300 */
  color: #1e3a8a;            /* blue-900 */
}

.badge-priority-medium {
  background-color: #fde047; /* yellow-300 */
  color: #713f12;            /* yellow-900 */
}

.badge-priority-high {
  background-color: #fca5a5; /* red-300 */
  color: #7f1d1d;            /* red-900 */
}

/* Dark mode adjustments for priority badges */
@media (prefers-color-scheme: dark) {
  .badge-priority-low {
    background-color: #1e40af; /* blue-800 */
    color: #bfdbfe;            /* blue-200 */
  }

  .badge-priority-medium {
    background-color: #854d0e; /* yellow-800 */
    color: #fef08a;            /* yellow-200 */
  }

  .badge-priority-high {
    background-color: #991b1b; /* red-800 */
    color: #fecaca;            /* red-200 */
  }
}
```

### Category Badges

```css
/* Category Badges */
.badge-category {
  background-color: var(--background);
}

.badge-category-work {
  background-color: #c4b5fd; /* violet-300 */
  color: #4c1d95;            /* violet-900 */
}

.badge-category-personal {
  background-color: #a5f3fc; /* cyan-200 */
  color: #164e63;            /* cyan-900 */
}

.badge-category-shopping {
  background-color: #fcd34d; /* amber-300 */
  color: #78350f;            /* amber-900 */
}

.badge-category-health {
  background-color: #86efac; /* green-300 */
  color: #14532d;            /* green-900 */
}

.badge-category-finance {
  background-color: #fda4af; /* rose-300 */
  color: #881337;            /* rose-900 */
}

.badge-category-education {
  background-color: #67e8f9; /* cyan-300 */
  color: #155e75;            /* cyan-800 */
}

/* Dark mode for category badges */
@media (prefers-color-scheme: dark) {
  .badge-category-work {
    background-color: #5b21b6;
    color: #ddd6fe;
  }

  .badge-category-personal {
    background-color: #155e75;
    color: #a5f3fc;
  }

  .badge-category-shopping {
    background-color: #92400e;
    color: #fef3c7;
  }

  .badge-category-health {
    background-color: #166534;
    color: #bbf7d0;
  }

  .badge-category-finance {
    background-color: #9f1239;
    color: #fecdd3;
  }

  .badge-category-education {
    background-color: #0e7490;
    color: #cffafe;
  }
}

/* Badge with icon */
.badge-brutal-icon {
  gap: 0.25rem;
}

.badge-brutal-icon svg {
  width: 12px;
  height: 12px;
}
```

---

## 4. Form Styles

### Input Fields

```css
/* Form Input Base Styles */
.input-brutal {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.input-brutal::placeholder {
  color: var(--foreground);
  opacity: 0.5;
}

.input-brutal:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.input-brutal:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.input-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* Input Error State */
.input-brutal.error {
  border-color: var(--primary);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--primary);
}

/* Input Success State */
.input-brutal.success {
  border-color: var(--secondary);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--secondary);
}

/* Textarea */
.textarea-brutal {
  min-height: 100px;
  resize: vertical;
}

/* Form Label */
.label-brutal {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Form Error Message */
.form-error {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary);
}

/* Form Group */
.form-group {
  margin-bottom: 1.25rem;
}
```

### Select Dropdowns

```css
/* Select Dropdown Styles */
.select-brutal {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%231a1a1a' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

@media (prefers-color-scheme: dark) {
  .select-brutal {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23fffbeb' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }
}

.select-brutal:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.select-brutal:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.select-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* Select Small Variant */
.select-brutal-sm {
  padding: 0.5rem 2rem 0.5rem 0.75rem;
  font-size: 0.875rem;
}
```

### Date Picker

```css
/* Date Picker Input Styles */
.datepicker-brutal {
  position: relative;
}

.datepicker-brutal input[type="date"] {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  font-family: inherit;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.datepicker-brutal input[type="date"]:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.datepicker-brutal input[type="date"]:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.datepicker-brutal input[type="date"]:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* Custom Date Picker Calendar Icon */
.datepicker-brutal input[type="date"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  filter: invert(0);
  opacity: 0.7;
}

@media (prefers-color-scheme: dark) {
  .datepicker-brutal input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1);
  }
}

/* Checkbox Styles */
.checkbox-brutal {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
}

.checkbox-brutal input[type="checkbox"] {
  appearance: none;
  width: 24px;
  height: 24px;
  background-color: var(--background);
  border: var(--border-width) solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}

.checkbox-brutal input[type="checkbox"]:checked {
  background-color: var(--secondary);
}

.checkbox-brutal input[type="checkbox"]:checked::after {
  content: "";
  position: absolute;
  left: 6px;
  top: 2px;
  width: 6px;
  height: 12px;
  border: solid var(--foreground);
  border-width: 0 3px 3px 0;
  transform: rotate(45deg);
}

.checkbox-brutal input[type="checkbox"]:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}
```

---

## 5. Calendar Styles

### Calendar Grid

```css
/* Calendar Container */
.calendar-brutal {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
}

/* Calendar Header */
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
  border-bottom: var(--border-width) solid var(--border-color);
}

.calendar-title {
  font-size: 1.25rem;
  font-weight: 800;
  text-transform: uppercase;
}

/* Calendar Navigation Buttons */
.calendar-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: var(--background);
  border: var(--border-width) solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.calendar-nav-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 var(--shadow-color);
}

.calendar-nav-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0 0 0 var(--shadow-color);
}

.calendar-nav-btn:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* Calendar Grid */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

/* Weekday Headers */
.calendar-weekday {
  padding: 0.5rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--foreground);
  opacity: 0.7;
}
```

### Day Cells

```css
/* Calendar Day Cell */
.calendar-day {
  position: relative;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  background-color: var(--background);
  border: 2px solid var(--border-color);
  cursor: pointer;
  transition: all 0.15s ease;
}

.calendar-day:hover {
  background-color: var(--accent-yellow);
  transform: translate(-1px, -1px);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

.calendar-day:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
  z-index: 1;
}

/* Today State */
.calendar-day.today {
  background-color: var(--secondary);
  font-weight: 800;
}

.calendar-day.today::after {
  content: "";
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 6px;
  height: 6px;
  background-color: var(--foreground);
  border-radius: 50%;
}

/* Selected State */
.calendar-day.selected {
  background-color: var(--primary);
  color: var(--background);
  box-shadow: 3px 3px 0 var(--shadow-color);
}

/* Other Month State (faded) */
.calendar-day.other-month {
  opacity: 0.4;
  background-color: transparent;
}

.calendar-day.other-month:hover {
  opacity: 0.7;
}

/* Disabled State */
.calendar-day.disabled {
  opacity: 0.3;
  cursor: not-allowed;
  pointer-events: none;
}
```

### Todo Indicators in Calendar

```css
/* Todo Indicators in Calendar Cells */
.calendar-day-todos {
  display: flex;
  gap: 2px;
  margin-top: 2px;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 100%;
}

.calendar-todo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
}

.calendar-todo-dot.priority-low {
  background-color: #3b82f6;
}

.calendar-todo-dot.priority-medium {
  background-color: #eab308;
}

.calendar-todo-dot.priority-high {
  background-color: #ef4444;
}

/* Todo Count Badge */
.calendar-todo-count {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 0.625rem;
  font-weight: 800;
  background-color: var(--primary);
  color: var(--background);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Calendar Legend */
.calendar-legend {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px dashed var(--border-color);
  flex-wrap: wrap;
}

.calendar-legend-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
}
```

---

## 6. Focus States and Accessibility

### Keyboard Focus Ring

```css
/* Global Focus Ring Override */
:focus {
  outline: none;
}

:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* Enhanced Focus for Interactive Elements */
.focus-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 4px;
  box-shadow: 0 0 0 2px var(--background), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

/* Focus Within for Container Elements */
.focus-within-brutal:focus-within {
  outline: 3px solid var(--accent-yellow);
  outline-offset: 4px;
}
```

### Skip Links

```css
/* Skip Links for Keyboard Navigation */
.skip-link {
  position: absolute;
  top: -100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 1.5rem;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  background-color: var(--accent-yellow);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  z-index: 10000;
  transition: top 0.2s ease;
  text-decoration: none;
}

.skip-link:focus {
  top: 1rem;
}

/* Screen Reader Only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Focus visible within for complex components */
.sr-only-focusable:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}

/* Announce for screen readers */
.announce {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
```

---

## 7. Animations

### Keyframe Animations

```css
/* Pulse Animation for Overdue Cards */
@keyframes pulse-overdue {
  0%, 100% {
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  }
  50% {
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color),
                0 0 0 4px rgba(220, 38, 38, 0.3);
  }
}

/* Drag Start Animation */
@keyframes drag-start {
  0% {
    transform: scale(1) rotate(0deg);
  }
  100% {
    transform: scale(1.05) rotate(3deg);
  }
}

/* Drag End Animation */
@keyframes drag-end {
  0% {
    transform: scale(1.05) rotate(3deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
  }
}

/* Drop Animation */
@keyframes drop-bounce {
  0% {
    transform: scale(1.05);
  }
  50% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
}

/* Slide In Animation */
@keyframes slide-in {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Shake Animation for Error */
@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-4px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(4px);
  }
}

/* Fade In Animation */
@keyframes fade-in {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

/* Animation Classes */
.animate-pulse-overdue {
  animation: pulse-overdue 2s ease-in-out infinite;
}

.animate-drag-start {
  animation: drag-start 0.2s ease forwards;
}

.animate-drag-end {
  animation: drag-end 0.2s ease forwards;
}

.animate-drop-bounce {
  animation: drop-bounce 0.3s ease;
}

.animate-slide-in {
  animation: slide-in 0.3s ease forwards;
}

.animate-shake {
  animation: shake 0.5s ease;
}

.animate-fade-in {
  animation: fade-in 0.2s ease forwards;
}
```

### Reduced Motion

```css
/* Reduced Motion Media Query */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .card-kanban:hover,
  .btn-brutal:hover,
  .input-brutal:hover,
  .select-brutal:hover {
    transform: none;
  }

  .card-kanban.dragging {
    transform: none;
    opacity: 0.8;
  }

  .animate-pulse-overdue {
    animation: none;
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color),
                0 0 0 4px rgba(220, 38, 38, 0.5);
  }
}
```

---

## 8. Responsive Breakpoints

### Mobile Layout (< 768px)

```css
/* Mobile: Single Column with Tabs */
@media (max-width: 767px) {
  /* Hide desktop column layout */
  .kanban-board {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  /* Tab Navigation */
  .column-tabs {
    display: flex;
    gap: 0;
    border: var(--border-width) solid var(--border-color);
    background-color: var(--background);
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
    margin-bottom: 1rem;
    overflow-x: auto;
  }

  .column-tab {
    flex: 1;
    padding: 0.75rem 1rem;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    text-align: center;
    border: none;
    border-right: 2px solid var(--border-color);
    background-color: transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s ease;
  }

  .column-tab:last-child {
    border-right: none;
  }

  .column-tab.active {
    background-color: var(--accent-yellow);
  }

  .column-tab:focus-visible {
    outline: 4px solid var(--accent-yellow);
    outline-offset: -4px;
  }

  /* Column visibility */
  .column-brutal {
    display: none;
    min-height: 300px;
  }

  .column-brutal.active {
    display: flex;
  }

  /* Card adjustments */
  .card-kanban {
    padding: 0.875rem;
  }

  .card-kanban-meta {
    flex-direction: column;
    align-items: flex-start;
  }

  /* Button adjustments */
  .btn-brutal {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  /* Calendar adjustments */
  .calendar-brutal {
    padding: 0.75rem;
  }

  .calendar-day {
    font-size: 0.75rem;
    padding: 0.25rem;
  }

  .calendar-todo-dot {
    width: 4px;
    height: 4px;
  }

  /* Form adjustments */
  .input-brutal,
  .select-brutal {
    padding: 0.625rem 0.875rem;
    font-size: 0.875rem;
  }

  /* Badge adjustments */
  .badge-brutal {
    padding: 0.1875rem 0.5rem;
    font-size: 0.625rem;
  }

  /* Header adjustments */
  .column-header {
    padding-bottom: 0.5rem;
  }

  .column-title {
    font-size: 1rem;
  }
}
```

### Tablet Layout (768px - 1024px)

```css
/* Tablet: 3 Columns, Compact */
@media (min-width: 768px) and (max-width: 1024px) {
  /* Hide mobile tabs */
  .column-tabs {
    display: none;
  }

  /* 3 column grid */
  .kanban-board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
  }

  /* All columns visible */
  .column-brutal {
    display: flex;
    min-height: 350px;
    padding: 0.75rem;
  }

  /* Compact cards */
  .card-kanban {
    padding: 0.75rem;
  }

  .card-kanban-title {
    font-size: 0.9375rem;
  }

  .card-kanban-description {
    font-size: 0.8125rem;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Compact buttons */
  .btn-brutal {
    padding: 0.625rem 1rem;
    font-size: 0.875rem;
  }

  /* Compact calendar */
  .calendar-brutal {
    padding: 0.875rem;
  }

  .calendar-day {
    font-size: 0.8125rem;
  }

  /* Column header */
  .column-header {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .column-title {
    font-size: 1rem;
  }

  /* Compact badges */
  .badge-brutal {
    padding: 0.1875rem 0.5rem;
    font-size: 0.625rem;
  }
}
```

### Desktop Layout (> 1024px)

```css
/* Desktop: Full Layout */
@media (min-width: 1025px) {
  /* Hide mobile tabs */
  .column-tabs {
    display: none;
  }

  /* Full 3 column grid */
  .kanban-board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.25rem;
  }

  /* All columns visible */
  .column-brutal {
    display: flex;
    min-height: 500px;
  }

  /* Full-size cards with hover effects */
  .card-kanban {
    padding: 1rem;
  }

  /* Full description visibility */
  .card-kanban-description {
    -webkit-line-clamp: 3;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Calendar sidebar layout option */
  .layout-with-calendar {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 1.5rem;
  }

  .layout-with-calendar .kanban-board {
    grid-column: 1;
  }

  .layout-with-calendar .calendar-brutal {
    grid-column: 2;
    position: sticky;
    top: 1rem;
    height: fit-content;
  }
}

/* Large Desktop (> 1440px) */
@media (min-width: 1441px) {
  .kanban-board {
    gap: 1.5rem;
    max-width: 1400px;
    margin: 0 auto;
  }

  .column-brutal {
    min-height: 600px;
  }

  .layout-with-calendar {
    grid-template-columns: 1fr 380px;
    max-width: 1600px;
  }
}
```

---

## Complete CSS to Append

Below is the complete CSS code ready to append to the existing `globals.css` file:

```css
/* ============================================
   KANBAN TODO APP - NEO-BRUTALISM EXTENSION
   ============================================ */

/* --- Additional CSS Custom Properties --- */
:root {
  /* Column Background Colors */
  --column-todo: #fef3c7;
  --column-in-progress: #dbeafe;
  --column-completed: #d1fae5;

  /* Drop Zone States */
  --drop-zone-active: rgba(78, 205, 196, 0.3);
  --drop-zone-invalid: rgba(255, 107, 107, 0.2);

  /* Overdue States */
  --overdue-bg: #fee2e2;
  --overdue-border: #dc2626;
}

@media (prefers-color-scheme: dark) {
  :root {
    --column-todo: #78350f;
    --column-in-progress: #1e3a5f;
    --column-completed: #064e3b;
    --drop-zone-active: rgba(78, 205, 196, 0.4);
    --drop-zone-invalid: rgba(255, 107, 107, 0.3);
    --overdue-bg: #450a0a;
    --overdue-border: #f87171;
  }
}

/* --- Column Styles --- */
.column-brutal {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.column-brutal-todo { background-color: var(--column-todo); }
.column-brutal-in-progress { background-color: var(--column-in-progress); }
.column-brutal-completed { background-color: var(--column-completed); }

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: var(--border-width) solid var(--border-color);
  margin-bottom: 0.5rem;
}

.column-title {
  font-size: 1.125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.column-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.75rem;
  height: 1.75rem;
  padding: 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  background-color: var(--foreground);
  color: var(--background);
  border: 2px solid var(--border-color);
}

.column-brutal.drop-zone-active {
  background-color: var(--drop-zone-active);
  box-shadow: 0 0 0 4px var(--secondary), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

.column-brutal.drop-zone-invalid {
  background-color: var(--drop-zone-invalid);
  box-shadow: 0 0 0 4px var(--primary), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

.column-brutal.drop-zone-over { transform: scale(1.02); }

/* --- Kanban Card Styles --- */
.card-kanban {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
  cursor: grab;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
  position: relative;
}

.card-kanban:hover {
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.card-kanban.dragging {
  cursor: grabbing;
  transform: rotate(3deg) scale(1.05);
  box-shadow: 8px 8px 0 var(--shadow-color);
  opacity: 0.9;
  z-index: 1000;
}

.card-kanban:focus-visible,
.card-kanban.keyboard-focused {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.card-kanban.selected {
  outline: 4px solid var(--accent-blue);
  outline-offset: 2px;
}

.card-kanban:active:not(.dragging) {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

.card-kanban-title {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  line-height: 1.3;
}

.card-kanban-description {
  font-size: 0.875rem;
  color: var(--foreground);
  opacity: 0.8;
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.card-kanban-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 2px dashed var(--border-color);
}

.card-kanban-due-date {
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

/* Overdue Card Styles */
.card-kanban.overdue {
  background-color: var(--overdue-bg);
  border-left: 6px solid var(--overdue-border);
  animation: pulse-overdue 2s ease-in-out infinite;
}

.card-kanban.overdue .card-kanban-due-date {
  color: var(--overdue-border);
  font-weight: 800;
}

.card-kanban.overdue::before {
  content: "!";
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background-color: var(--overdue-border);
  color: white;
  font-weight: 900;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--border-color);
}

.card-kanban.due-soon { border-left: 6px solid var(--accent-yellow); }
.card-kanban.due-soon .card-kanban-due-date { color: #b45309; font-weight: 700; }

/* --- Badge Styles --- */
.badge-brutal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.625rem;
  font-size: 0.6875rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 2px solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

.badge-priority-low { background-color: #93c5fd; color: #1e3a8a; }
.badge-priority-medium { background-color: #fde047; color: #713f12; }
.badge-priority-high { background-color: #fca5a5; color: #7f1d1d; }

@media (prefers-color-scheme: dark) {
  .badge-priority-low { background-color: #1e40af; color: #bfdbfe; }
  .badge-priority-medium { background-color: #854d0e; color: #fef08a; }
  .badge-priority-high { background-color: #991b1b; color: #fecaca; }
}

.badge-category { background-color: var(--background); }
.badge-category-work { background-color: #c4b5fd; color: #4c1d95; }
.badge-category-personal { background-color: #a5f3fc; color: #164e63; }
.badge-category-shopping { background-color: #fcd34d; color: #78350f; }
.badge-category-health { background-color: #86efac; color: #14532d; }
.badge-category-finance { background-color: #fda4af; color: #881337; }
.badge-category-education { background-color: #67e8f9; color: #155e75; }

@media (prefers-color-scheme: dark) {
  .badge-category-work { background-color: #5b21b6; color: #ddd6fe; }
  .badge-category-personal { background-color: #155e75; color: #a5f3fc; }
  .badge-category-shopping { background-color: #92400e; color: #fef3c7; }
  .badge-category-health { background-color: #166534; color: #bbf7d0; }
  .badge-category-finance { background-color: #9f1239; color: #fecdd3; }
  .badge-category-education { background-color: #0e7490; color: #cffafe; }
}

.badge-brutal-icon { gap: 0.25rem; }
.badge-brutal-icon svg { width: 12px; height: 12px; }

/* --- Form Styles --- */
.input-brutal {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.input-brutal::placeholder { color: var(--foreground); opacity: 0.5; }

.input-brutal:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.input-brutal:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.input-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

.input-brutal.error {
  border-color: var(--primary);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--primary);
}

.input-brutal.success {
  border-color: var(--secondary);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--secondary);
}

.textarea-brutal { min-height: 100px; resize: vertical; }

.label-brutal {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-error {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary);
}

.form-group { margin-bottom: 1.25rem; }

.select-brutal {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%231a1a1a' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

@media (prefers-color-scheme: dark) {
  .select-brutal {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23fffbeb' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }
}

.select-brutal:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.select-brutal:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.select-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

.select-brutal-sm { padding: 0.5rem 2rem 0.5rem 0.75rem; font-size: 0.875rem; }

.datepicker-brutal { position: relative; }

.datepicker-brutal input[type="date"] {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  font-family: inherit;
  background-color: var(--background);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.datepicker-brutal input[type="date"]:hover {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--shadow-offset) + 1px) calc(var(--shadow-offset) + 1px) 0 var(--shadow-color);
}

.datepicker-brutal input[type="date"]:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: calc(var(--shadow-offset) + 2px) calc(var(--shadow-offset) + 2px) 0 var(--shadow-color);
}

.datepicker-brutal input[type="date"]:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

.datepicker-brutal input[type="date"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  filter: invert(0);
  opacity: 0.7;
}

@media (prefers-color-scheme: dark) {
  .datepicker-brutal input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); }
}

.checkbox-brutal {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
}

.checkbox-brutal input[type="checkbox"] {
  appearance: none;
  width: 24px;
  height: 24px;
  background-color: var(--background);
  border: var(--border-width) solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}

.checkbox-brutal input[type="checkbox"]:checked { background-color: var(--secondary); }

.checkbox-brutal input[type="checkbox"]:checked::after {
  content: "";
  position: absolute;
  left: 6px;
  top: 2px;
  width: 6px;
  height: 12px;
  border: solid var(--foreground);
  border-width: 0 3px 3px 0;
  transform: rotate(45deg);
}

.checkbox-brutal input[type="checkbox"]:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

/* --- Calendar Styles --- */
.calendar-brutal {
  border: var(--border-width) solid var(--border-color);
  background-color: var(--background);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  padding: 1rem;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
  border-bottom: var(--border-width) solid var(--border-color);
}

.calendar-title {
  font-size: 1.25rem;
  font-weight: 800;
  text-transform: uppercase;
}

.calendar-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: var(--background);
  border: var(--border-width) solid var(--border-color);
  box-shadow: 2px 2px 0 var(--shadow-color);
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.calendar-nav-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 var(--shadow-color);
}

.calendar-nav-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0 0 0 var(--shadow-color);
}

.calendar-nav-btn:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.calendar-weekday {
  padding: 0.5rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--foreground);
  opacity: 0.7;
}

.calendar-day {
  position: relative;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  background-color: var(--background);
  border: 2px solid var(--border-color);
  cursor: pointer;
  transition: all 0.15s ease;
}

.calendar-day:hover {
  background-color: var(--accent-yellow);
  transform: translate(-1px, -1px);
  box-shadow: 2px 2px 0 var(--shadow-color);
}

.calendar-day:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 2px;
  z-index: 1;
}

.calendar-day.today {
  background-color: var(--secondary);
  font-weight: 800;
}

.calendar-day.today::after {
  content: "";
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 6px;
  height: 6px;
  background-color: var(--foreground);
  border-radius: 50%;
}

.calendar-day.selected {
  background-color: var(--primary);
  color: var(--background);
  box-shadow: 3px 3px 0 var(--shadow-color);
}

.calendar-day.other-month { opacity: 0.4; background-color: transparent; }
.calendar-day.other-month:hover { opacity: 0.7; }
.calendar-day.disabled { opacity: 0.3; cursor: not-allowed; pointer-events: none; }

.calendar-day-todos {
  display: flex;
  gap: 2px;
  margin-top: 2px;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 100%;
}

.calendar-todo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
}

.calendar-todo-dot.priority-low { background-color: #3b82f6; }
.calendar-todo-dot.priority-medium { background-color: #eab308; }
.calendar-todo-dot.priority-high { background-color: #ef4444; }

.calendar-todo-count {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 0.625rem;
  font-weight: 800;
  background-color: var(--primary);
  color: var(--background);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
}

.calendar-legend {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px dashed var(--border-color);
  flex-wrap: wrap;
}

.calendar-legend-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
}

/* --- Focus States and Accessibility --- */
:focus { outline: none; }
:focus-visible { outline: 4px solid var(--accent-yellow); outline-offset: 2px; }

.focus-brutal:focus-visible {
  outline: 4px solid var(--accent-yellow);
  outline-offset: 4px;
  box-shadow: 0 0 0 2px var(--background), var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
}

.focus-within-brutal:focus-within {
  outline: 3px solid var(--accent-yellow);
  outline-offset: 4px;
}

.skip-link {
  position: absolute;
  top: -100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 1.5rem;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  background-color: var(--accent-yellow);
  color: var(--foreground);
  border: var(--border-width) solid var(--border-color);
  box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
  z-index: 10000;
  transition: top 0.2s ease;
  text-decoration: none;
}

.skip-link:focus { top: 1rem; }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.sr-only-focusable:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}

.announce {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

/* --- Animations --- */
@keyframes pulse-overdue {
  0%, 100% { box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color); }
  50% { box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color), 0 0 0 4px rgba(220, 38, 38, 0.3); }
}

@keyframes drag-start {
  0% { transform: scale(1) rotate(0deg); }
  100% { transform: scale(1.05) rotate(3deg); }
}

@keyframes drag-end {
  0% { transform: scale(1.05) rotate(3deg); }
  100% { transform: scale(1) rotate(0deg); }
}

@keyframes drop-bounce {
  0% { transform: scale(1.05); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); }
}

@keyframes slide-in {
  0% { opacity: 0; transform: translateY(-10px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
  20%, 40%, 60%, 80% { transform: translateX(4px); }
}

@keyframes fade-in {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

.animate-pulse-overdue { animation: pulse-overdue 2s ease-in-out infinite; }
.animate-drag-start { animation: drag-start 0.2s ease forwards; }
.animate-drag-end { animation: drag-end 0.2s ease forwards; }
.animate-drop-bounce { animation: drop-bounce 0.3s ease; }
.animate-slide-in { animation: slide-in 0.3s ease forwards; }
.animate-shake { animation: shake 0.5s ease; }
.animate-fade-in { animation: fade-in 0.2s ease forwards; }

/* Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .card-kanban:hover, .btn-brutal:hover, .input-brutal:hover, .select-brutal:hover { transform: none; }
  .card-kanban.dragging { transform: none; opacity: 0.8; }
  .animate-pulse-overdue {
    animation: none;
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color), 0 0 0 4px rgba(220, 38, 38, 0.5);
  }
}

/* --- Responsive Breakpoints --- */

/* Mobile: Single Column with Tabs */
@media (max-width: 767px) {
  .kanban-board { display: flex; flex-direction: column; gap: 0; }

  .column-tabs {
    display: flex;
    gap: 0;
    border: var(--border-width) solid var(--border-color);
    background-color: var(--background);
    box-shadow: var(--shadow-offset) var(--shadow-offset) 0 var(--shadow-color);
    margin-bottom: 1rem;
    overflow-x: auto;
  }

  .column-tab {
    flex: 1;
    padding: 0.75rem 1rem;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    text-align: center;
    border: none;
    border-right: 2px solid var(--border-color);
    background-color: transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s ease;
  }

  .column-tab:last-child { border-right: none; }
  .column-tab.active { background-color: var(--accent-yellow); }
  .column-tab:focus-visible { outline: 4px solid var(--accent-yellow); outline-offset: -4px; }

  .column-brutal { display: none; min-height: 300px; }
  .column-brutal.active { display: flex; }

  .card-kanban { padding: 0.875rem; }
  .card-kanban-meta { flex-direction: column; align-items: flex-start; }
  .btn-brutal { padding: 0.75rem 1rem; font-size: 0.875rem; }
  .calendar-brutal { padding: 0.75rem; }
  .calendar-day { font-size: 0.75rem; padding: 0.25rem; }
  .calendar-todo-dot { width: 4px; height: 4px; }
  .input-brutal, .select-brutal { padding: 0.625rem 0.875rem; font-size: 0.875rem; }
  .badge-brutal { padding: 0.1875rem 0.5rem; font-size: 0.625rem; }
  .column-header { padding-bottom: 0.5rem; }
  .column-title { font-size: 1rem; }
}

/* Tablet: 3 Columns, Compact */
@media (min-width: 768px) and (max-width: 1024px) {
  .column-tabs { display: none; }
  .kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
  .column-brutal { display: flex; min-height: 350px; padding: 0.75rem; }
  .card-kanban { padding: 0.75rem; }
  .card-kanban-title { font-size: 0.9375rem; }
  .card-kanban-description {
    font-size: 0.8125rem;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .btn-brutal { padding: 0.625rem 1rem; font-size: 0.875rem; }
  .calendar-brutal { padding: 0.875rem; }
  .calendar-day { font-size: 0.8125rem; }
  .column-header { flex-wrap: wrap; gap: 0.5rem; }
  .column-title { font-size: 1rem; }
  .badge-brutal { padding: 0.1875rem 0.5rem; font-size: 0.625rem; }
}

/* Desktop: Full Layout */
@media (min-width: 1025px) {
  .column-tabs { display: none; }
  .kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
  .column-brutal { display: flex; min-height: 500px; }
  .card-kanban { padding: 1rem; }
  .card-kanban-description {
    -webkit-line-clamp: 3;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .layout-with-calendar {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 1.5rem;
  }
  .layout-with-calendar .kanban-board { grid-column: 1; }
  .layout-with-calendar .calendar-brutal {
    grid-column: 2;
    position: sticky;
    top: 1rem;
    height: fit-content;
  }
}

/* Large Desktop */
@media (min-width: 1441px) {
  .kanban-board { gap: 1.5rem; max-width: 1400px; margin: 0 auto; }
  .column-brutal { min-height: 600px; }
  .layout-with-calendar { grid-template-columns: 1fr 380px; max-width: 1600px; }
}
```

---

## Implementation Notes

### Usage Examples

1. **Column with status color:**
   ```html
   <div class="column-brutal column-brutal-todo">
     <div class="column-header">
       <h2 class="column-title">To Do</h2>
       <span class="column-count">5</span>
     </div>
     <!-- cards go here -->
   </div>
   ```

2. **Kanban card with overdue state:**
   ```html
   <div class="card-kanban overdue" tabindex="0">
     <h3 class="card-kanban-title">Task Title</h3>
     <p class="card-kanban-description">Description text...</p>
     <div class="card-kanban-meta">
       <span class="badge-brutal badge-priority-high">High</span>
       <span class="card-kanban-due-date">Due: Jan 10</span>
     </div>
   </div>
   ```

3. **Form with Neo-Brutalism styling:**
   ```html
   <div class="form-group">
     <label class="label-brutal" for="title">Title</label>
     <input type="text" id="title" class="input-brutal" placeholder="Enter task title">
   </div>
   ```

### Accessibility Checklist

- All interactive elements have visible focus states (4px yellow outline)
- Skip links are provided for keyboard navigation
- Color is not the only indicator (icons and text accompany colors)
- Reduced motion preferences are respected
- Screen reader announcements use `.sr-only` and `.announce` classes
- ARIA live regions should be used for dynamic content updates

### Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- CSS custom properties require IE11 fallbacks if needed
- `aspect-ratio` may need fallback for older browsers
- SVG data URIs in select dropdowns work in all modern browsers
