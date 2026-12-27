## Current status

The application now has a shared layout and client-side routing.

Implemented routes:
- Home: /
- Login placeholder: /login
- Tasks placeholder: /tasks
- Task details preview: /tasks/:taskId
- Not-found page for unmatched routes

The shared layout includes navigation, active-link styling, a footer
and a keyboard-accessible skip-to-content control.

Routing uses HashRouter.

Task data, CRUD operations, authentication and deployment are not
implemented yet. All routes are currently public.

## Testing

Vitest uses jsdom, with React Testing Library and jest-dom.

The six tests in src/test/App.test.tsx cover page rendering,
navigation, active-link state, dynamic route parameters,
not-found recovery and the skip-to-content control.

Tests use MemoryRouter to start the application at specific routes.
Data and authentication tests will be added with those features.

Run tests with npm test, or npm.cmd test in Windows PowerShell.

## AI assistance and attribution

Vite generated the original React TypeScript project scaffold.

ChatGPT assisted with planning, Windows npm troubleshooting,
testing configuration and documentation.

ChatGPT drafted the initial routing, shared layout, page placeholders,
CSS and routing tests. At this stage, these custom implementation
files are AI-assisted.

This declaration will be updated as development continues.

### Task data

The application loads ten sample tasks from
public/data/tasks.json using fetch().

Each task contains an ID, title, description, due date and status.

The task list and task details pages display the loaded data.
Loading, error and empty states are handled.

Task data currently uses local React state.


### State management

Zustand is used to store task data and its loading status.

The task list and task details pages share the same store.
This avoids fetching the JSON file every time the user
moves between pages.

Refreshing the browser resets the store.
If loading fails, the user can refresh to try again.

### Authentication

StudyTask uses simulated authentication.

Demo username: demo
Demo password: study123

The login form checks the entered credentials and creates
a simulated token in the Zustand store.

The task list and task details routes are protected.
Logout removes the token and redirects to the login page.

The token is stored in memory, so refreshing the browser
logs the user out.

This is not real authentication. Client-side tokens can
be manipulated, and JavaScript injection (XSS) could
access application state. The JSON data is publicly
accessible and does not contain confidential information.


### Task creation

Users can create tasks using the Add task button.

The form uses controlled inputs with React useState.
Validation checks the title, description and due date.

Valid tasks are added to the Zustand store and appear
immediately in the task list.

Changes are temporary and are lost when the browser
is refreshed.

The TaskForm component will also be reused for editing.

### Task editing

Users can edit existing tasks from the task details page.

The same TaskForm component is used for creating and
editing tasks. Existing values are automatically filled
into the form.

The Zustand store updates the selected task using its ID.

The task list displays the updated values immediately
without refreshing the page.

### Task deletion

Users can delete tasks from the task details page.

A confirmation dialog appears before deletion.

If confirmed, the selected task is removed from
the Zustand store using the filter method.

The task list updates immediately and displays
a success message.

Cancelling the confirmation keeps the task unchanged.

### Reusable components

StudyTask uses reusable components to reduce repeated code.

PagePanel provides a consistent page layout.
ActionLink provides consistent navigation buttons.
FeedbackMessage displays success and error messages.
TaskLoadState handles loading and error states.
TaskInfo displays the task status and due date.
TaskForm is shared between task creation and editing.

### Responsive design and accessibility

The application uses CSS Grid, Flexbox and media queries.

The task list displays two columns on larger screens
and one column on mobile screens.

Accessibility features include semantic HTML, form labels,
keyboard focus indicators, skip-to-content navigation
and accessible error messages.


## Testing

StudyTask uses Vitest and React Testing Library.

The application includes 34 tests covering routing,
authentication, JSON data retrieval, CRUD operations,
form validation, accessibility and error handling.

Mock requests are used to test successful and failed
data operations.

Run the tests using npm test.

## Deployment

StudyTask uses GitHub Pages for static hosting.

Expected live URL:
https://mmworktemp.github.io/studytask/

GitHub Actions automatically tests, builds and deploys
the application when changes are pushed to main.

Vite uses /studytask/ as its base path.
HashRouter handles client-side navigation.

The deployment workflow is adapted from:
https://vite.dev/guide/static-deploy#github-pages