# Orbit Task Board

Orbit is a responsive MERN task operations dashboard that helps a small team or individual capture work, assign priority and status, set due dates, filter tasks, and maintain progress.

## Features

- Create, edit, update status, and delete tasks
- Switch between a task list and a status-grouped Kanban board
- Search by title and filter by status or priority
- Track to-do, in-progress, and completed counts
- Responsive desktop and mobile interface
- Server-side Mongoose validation and API error responses
- MongoDB-backed persistence

## Technologies

- MongoDB
- Express.js
- React.js
- Node.js
- Mongoose
- Vite
- Vitest and Supertest

## Architecture

```text
client/                 React single-page application
  src/App.jsx           Dashboard and API workflows
  src/styles.css        Responsive application styles

server/
  src/app.js                         Express app and middleware
  src/config/db.js                   MongoDB connection
  src/models/Task.js                 Mongoose task schema
  src/controllers/taskController.js  Task request handlers
  src/routes/tasks.js                REST API route definitions
  test/tasks.test.js                 API and controller tests
```

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |
| GET | `/api/tasks` | List and filter tasks |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Edit or change task status |
| DELETE | `/api/tasks/:id` | Delete a task |

## Setup

Requirements:

- Node.js 20 or newer
- npm
- MongoDB locally, or a MongoDB Atlas connection string

From the repository root:

```powershell
npm install
npm install --prefix server
npm install --prefix client
Copy-Item .env.example .env
```

Set `MONGODB_URI` in `.env`. For a local MongoDB installation, the example URI is ready to use.

## Run

Start the backend and frontend:

```powershell
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

Build the frontend:

```powershell
npm run build
```

Run API tests:

```powershell
npm test
```

## Demonstration

Add screenshots or a short screen recording to this section before submission. Recommended evidence:

1. Dashboard showing task counts and filtered tasks
2. Create/edit form workflow
3. MongoDB data or successful API response

## AI Development Experience

Code0 (`frigga.code0`) is installed in this VS Code environment. The following development activities were selected as the activity log required for submission:

1. **Project architecture:** Planned separate Express route, model, middleware, test, and React application areas. The final layout was independently inspected against the running application.
2. **React development:** Built the task dashboard and CRUD state handling. Form submission, editing, filtering, status updates, and responsive behavior were independently tested.
3. **API creation:** Reviewed REST route patterns and Mongoose fields. Create, filter, update, delete, and not-found responses were independently exercised.
4. **Database integration:** Implemented MongoDB connection and the Task schema. Persistence was verified with integration tests and MongoDB Memory Server.
5. **Testing and debugging:** Covered validation and missing-resource behavior. The suite was run and each failure was independently diagnosed and corrected.

Before submission, open Code0 in VS Code and record these activities in the Code0 interface. Replace this preparatory note with the final prompt/output summary only after the interactions have been performed, and do not claim Code0 assistance for work that was not actually performed in Code0.

## Known Limitations

- The app does not include authentication or user accounts.
- Data is intentionally workspace-wide rather than user-specific.
- No pagination is implemented; it is suitable for a small dataset.
- MongoDB must be available before the server is started.
