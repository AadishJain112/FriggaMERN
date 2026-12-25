# Orbit Task Board

Orbit is a small MERN task-management application for organizing work in one place. Users can create tasks, set priority and due dates, track progress in a list or Kanban-style board, and search or filter tasks.

**Repository:** [AadishJain112/FriggaMERN](https://github.com/AadishJain112/FriggaMERN)

## Features

- Create, edit, and delete tasks
- Set task status: To do, In progress, or Done
- Set Low, Medium, or High priority and an optional due date
- Switch between a task list and a Kanban board grouped by status
- Move tasks between statuses using the task status control
- Search tasks by title and filter by status or priority
- View task counts by status
- Responsive layout for desktop and mobile
- Validate task data on the server and return JSON errors for failed requests
- Persist tasks in MongoDB

## Screenshots

Task list and quick-add form:

![Orbit task list and quick-add form](./screenshots/Screenshot%202026-12-25%20161137.png)

The repository also contains additional screenshots. Before publishing any populated-board screenshot, make sure it does not expose personal task details.

## Technology

- **MongoDB** and **Mongoose** — task persistence and schema validation
- **Express.js** and **Node.js** — REST API
- **React.js** — user interface
- **Vite** — frontend development and production build
- **Vitest**, **Supertest**, and **MongoDB Memory Server** — API and controller tests

## Architecture

```text
client/
  index.html
  vite.config.js
  src/
    main.jsx                    React entry point
    App.jsx                     Task list, board, forms, and API calls
    styles.css                  Responsive styles

server/
  src/
    app.js                      Express app and middleware registration
    server.js                   Environment setup, MongoDB connection, and startup
    config/db.js                MongoDB connection helper
    models/Task.js              Mongoose task schema
    controllers/taskController.js
                                Task request handlers and database operations
    routes/tasks.js             REST route definitions
    middleware/errorHandler.js  Not-found and error responses
  test/
    tasks.test.js               API integration and controller tests
```

The React client calls the Express API. Express routes delegate request handling to the task controller, which uses the Mongoose model to read and update MongoDB.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |
| GET | `/api/tasks` | List tasks; supports `status`, `priority`, `search`, and `sort` query parameters |
| GET | `/api/tasks/:id` | Get a task |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete a task |

Task status values are `todo`, `in-progress`, and `done`. Priority values are `low`, `medium`, and `high`.

## Requirements

- Node.js 20.19+ or 22.12+ (or a newer compatible release)
- npm
- MongoDB running locally, or a MongoDB Atlas connection URI

## Setup

Run these commands from the repository root in PowerShell:

```powershell
npm install
npm install --prefix server
npm install --prefix client
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `MONGODB_URI` in `.env` to your MongoDB connection string. The other example values configure the API port and allowed frontend origin. Keep `.env` private; it is ignored by Git.

## Run the application

From the repository root:

```powershell
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Build and tests

Build the production frontend:

```powershell
npm run build
```

Run the API and controller test suite:

```powershell
npm test
```

The tests use MongoDB Memory Server, so the first run may need to download its MongoDB binary.

## Code0 development activities

Code0 was used as a development assistant for API architecture and testing. Its suggestions were reviewed, and the resulting application behavior was verified independently.

1. **Backend architecture review:** Code0 identified that task handling was concentrated in the route module and suggested a dedicated controller. The project now separates route definitions in `server/src/routes/tasks.js` from handlers in `server/src/controllers/taskController.js`.
2. **Controller refactor:** Code0 assisted with moving task operations into the controller and delegating the routes to it. I reviewed the endpoint behavior and corrected an incorrect controller import path found during verification.
3. **Testing and debugging:** Code0 assisted with controller test coverage and reported the initial test result. I ran the suite locally, investigated the import failure, fixed it, and verified the final 14-test suite passed.
4. **Architecture documentation:** Code0 pointed out that the README architecture diagram did not show the controller. I updated the diagram to reflect the files that are actually in the project.

## Known limitations

- There is no authentication or per-user task ownership; tasks belong to the configured MongoDB database.
- Pagination is not implemented, so the app is intended for a small task collection.
- The backend requires a reachable MongoDB instance to start.
