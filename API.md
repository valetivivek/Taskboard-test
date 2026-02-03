# TaskBoard API Documentation

Base URL: `http://localhost:5001/api`

## Authentication

### Register User
`POST /auth/register`
- **Body**: `{ "displayName": "John Doe", "email": "john@example.com", "password": "password123" }`
- **Response**: User object + JWT Cookie

### Login User
`POST /auth/login`
- **Body**: `{ "email": "john@example.com", "password": "password123" }`
- **Response**: User object + JWT Cookie

### Get Profile
`GET /auth/me`
- **Headers**: Cookie (JWT)
- **Response**: Current user profile

## Workspaces

### Create Workspace
`POST /workspaces`
- **Body**: `{ "name": "Engineering Team", "description": "Main dev workspace" }`
- **Response**: Workspace object with user as admin

### Get User Workspaces
`GET /workspaces`
- **Response**: List of workspaces the user belongs to

### Get Workspace Details
`GET /workspaces/:id`
- **Response**: Workspace details + Members list

### Join Workspace
`POST /workspaces/join/:code`
- **Response**: Updated Workspace object

## Boards

### Create Board
`POST /boards`
- **Body**: `{ "workspaceId": "...", "name": "Sprint 1", "description": "..." }`
- **Response**: Board object

### Get Workspace Boards
`GET /boards/workspace/:workspaceId`
- **Response**: List of boards for the workspace

## Cards

### Create Card
`POST /cards`
- **Body**: `{ "boardId": "...", "column": "Assigned", "title": "Fix Bug", "priority": "high" }`
- **Response**: Card object

### Update Card (Move/Edit)
`PATCH /cards/:id`
- **Body**: `{ "column": "In Progress", "order": 1, "title": "New Title", "assignees": ["userId1"] }`
- **Response**: Updated Card object

### Delete Card
`DELETE /cards/:id`
- **Response**: `{ "message": "Card removed" }`
