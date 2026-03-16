# Match Schedule DetailPage Design

**Date:** 2026-03-09
**Status:** Approved
**Author:** Design Discussion with User

## Overview

Create a DetailPage for Match Schedule management with toggle-based inline editing functionality. The page will display full schedule information and allow inline editing without leaving the page.

## Page Layout & Structure

### Route
- `/admin/schedules/:scheduleId`

### Sections

1. **Header Section**
   - Back button to return to list
   - Title: match name format ("홈팀 vs 어웨이팀")
   - Match status badge (예정/진행중/종료)
   - Action buttons:
     - View mode: Edit, Delete
     - Edit mode: Save, Cancel

2. **Grid Layout** (2-3 columns)
   - Match Info Card: teams, date/time, status
   - Stadium Info Card: name, address, capacity
   - Additional Info Card: created/updated dates

3. **Edit Mode**
   - Toggle switch between view/edit modes
   - Date/time picker for matchDate
   - Dropdown selects for homeTeamId, awayTeamId, stadiumId
   - Form validation and error handling

### State Management

```javascript
{
  schedule: null,      // fetched schedule data
  loading: false,      // API loading state
  error: null,         // error message
  isEditing: false,    // edit mode toggle
  editForm: {},        // form data for editing
  deleteModal: {       // delete confirmation
    isOpen: false,
    loading: false
  }
}
```

## Components & Data Flow

### Main Component: DetailPage.jsx

- Fetches schedule data via `getSchedule(id)` API
- Manages edit mode toggle
- Handles form submission with `updateSchedule(id, data)`
- Handles deletion with `deleteSchedule(id)`

### Reusing Existing Components

- `BackButton` - from team components
- `Icons` - from team components
- `SectionCard` - for organizing content sections
- `ErrorMessage` - for error display
- `DeleteConfirmModal` - from schedule components (or team)

### Data Flow

```
1. Page Load → useEffect calls getSchedule(scheduleId)
2. API Response → set schedule state, hide loading
3. User clicks Edit → set isEditing(true), populate editForm
4. User modifies form → editForm state updates
5. User clicks Save → call updateSchedule() → API → refresh → exit edit mode
6. User clicks Cancel → discard editForm → exit edit mode
7. User clicks Delete → show modal → confirm → deleteSchedule() → navigate
```

### Form Fields (Edit Mode)

| Field | Type | Source |
|-------|------|--------|
| matchDate | datetime picker | direct input |
| homeTeamId | dropdown | getTeams() API |
| awayTeamId | dropdown | getTeams() API |
| stadiumId | dropdown | getStadiums() API |

## API Integration

### Existing APIs (schedule.js)

```javascript
// All functions already exist
getSchedule(id)          // Fetch single schedule
updateSchedule(id, data) // Update schedule
deleteSchedule(id)       // Delete schedule
```

### Additional Dependencies

```javascript
getTeams()    // For team dropdowns
getStadiums() // For stadium dropdown
```

### Error Handling

1. **Loading State**
   - Spinner while fetching initial data
   - Disable save button during submission

2. **Error Scenarios**
   - 404 Not Found → Error message + back button
   - Network Error → ErrorMessage component
   - Validation Error → Inline form errors
   - Delete Failure → Keep modal open + show error

3. **Success Handling**
   - Update success → Refresh data, exit edit mode
   - Delete success → Navigate to list page

### Data Validation

- Required: matchDate, homeTeamId, awayTeamId, stadiumId
- Date/time validation (future or allow past for historical records)
- Home and away teams must be different

## Testing & Verification

### API Connection (Required)

- [ ] Confirm `getSchedule(id)` returns data correctly
- [ ] Verify schedule detail page displays fetched data
- [ ] Test loading states during API calls
- [ ] Verify error handling when API fails

### View Mode

- [ ] All schedule fields display correctly
- [ ] Team names, stadium name show from nested relations
- [ ] Date/time formatted in Korean locale
- [ ] Match status badge shows correct state

### Edit Mode

- [ ] Toggle between view/edit modes works
- [ ] Form pre-populates with existing data
- [ ] Team/stadium dropdowns populate from APIs
- [ ] Save button calls `updateSchedule()` correctly
- [ ] Cancel button discards changes

### Delete Functionality

- [ ] Delete confirmation modal appears
- [ ] Delete button triggers `deleteSchedule()`
- [ ] After deletion, navigates to list page

### Navigation

- [ ] Back button returns to list page
- [ ] Row click in ScheduleTable navigates to detail page

### Route Configuration

Add to `scheduleRouter.jsx`:

```javascript
{
    path: ':scheduleId',
    element: <Suspense fallback={<LoadingFallback />}><DetailPage /></Suspense>
}
```

## Design Approach

**Selected:** Toggle-based Inline Editing (Approach 1)

View mode displays data with an Edit button. Edit mode shows form inputs with Save/Cancel buttons. This provides clear UX separation and consistent patterns with the existing codebase.
