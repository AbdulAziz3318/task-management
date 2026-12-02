
# TaskFlow – Full-Stack Task & Project Management Application

TaskFlow is a full-stack web application that helps users manage their daily tasks and organize them into projects. It provides secure authentication, task management, project management, and a responsive dashboard.

## Live Deployment

- **Frontend:** https://task-management-3-tau.vercel.app/
- **Backend:** https://task-management-1-7gu7.onrender.com/

## Features

### 1. User Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- User-specific data access.

### 2. Task Management
- Create new tasks.
- View all tasks.
- Update task details.
- Delete tasks.
- Track task status:
  - Pending
  - In Progress
  - Completed
- Associate tasks with projects.

### 3. Project Management
- Create new projects.
- View all projects.
- Update project details.
- Delete projects.
- Track project status:
  - Active
  - Completed
  - On Hold
- View tasks associated with each project.
- Display task counts for projects.

### 4. User Profile Management
- View user profile information.
- Update user name and email.
- Access profile through authenticated APIs.

### 5. Dashboard
- View task statistics.
- Monitor task progress.
- View project information.
- Manage tasks and projects from the application.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| API | REST API |
| Deployment | Vercel and Render |

## Project Structure

```text
TaskFlow/
│
├── controllers/
│   ├── authController.js
│   ├── taskController.js
│   ├── projectController.js
│   └── userController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Task.js
│   └── Project.js
│
├── routes/
│   ├── authRoutes.js
│   ├── taskRoutes.js
│   ├── projectRoutes.js
│   └── userRoutes.js
│
├── server.js
│
└── task-management-frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── ...
```

## Installation and Setup

### Prerequisites

- Node.js 18+
- npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd TaskFlow
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file in the backend directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use the exact variable names expected by your backend configuration.

### 4. Start the Backend

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Install Frontend Dependencies

```bash
cd task-management-frontend
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## API Documentation

All protected endpoints require JWT authentication.

Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |

### User APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Get current user profile |
| PATCH | `/api/users/me` | Update user profile |

### Project APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | Get all user projects |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get all user tasks |
| GET | `/api/tasks/:id` | Get task details |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Filter Tasks by Project

```http
GET /api/tasks?projectId=PROJECT_ID
```

## Example API Requests

### Create a Project

**POST** `/api/projects`

```json
{
  "name": "Website Redesign",
  "description": "Redesign the company website",
  "status": "active"
}
```

### Create a Task

**POST** `/api/tasks`

```json
{
  "title": "Develop Homepage",
  "description": "Create a responsive homepage",
  "status": "pending",
  "projectId": "PROJECT_ID"
}
```

## Testing Checklist

- User registration and login.
- JWT authentication.
- Access protected routes.
- Retrieve and update user profile.
- Create, view, update, and delete projects.
- Create, view, update, and delete tasks.
- Assign tasks to projects.
- Filter tasks by project.
- Verify user-specific data access.
- Verify database persistence.
- Test frontend and backend integration.
- Verify deployed application functionality.

## Deployment

### Frontend – Vercel

The frontend is deployed using Vercel.

URL: https://task-management-3-tau.vercel.app/

### Backend – Render

The backend API is deployed using Render.

URL: https://task-management-1-7gu7.onrender.com/

Environment variables must be configured in the respective deployment platforms.

## Security

- Passwords are hashed before database storage.
- JWT tokens protect private routes.
- User data is scoped to the authenticated account.
- Input validation is performed on API requests.
- Sensitive environment variables are not committed to GitHub.

## Future Enhancements

- Task priorities and deadlines.
- Advanced search and filtering.
- Team collaboration.
- Notifications and reminders.
- Activity tracking.
- Automated testing.

## Conclusion

TaskFlow demonstrates a full-stack task and project management application using React.js, Node.js, Express.js, and MongoDB. It provides user authentication, task management, project organization, and profile management through RESTful APIs.

The application builds upon the existing WA-3 and WA-4 implementation and extends it with additional project and user management capabilities.
