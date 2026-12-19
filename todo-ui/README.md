# To-Do List Application

## Project Overview

This is a full-stack To-Do List Application developed using
React.js, Node.js, Express.js, MongoDB, and JWT authentication.

The application allows registered users to create, view,
update, complete, and delete their own tasks.

## Technologies Used

- React.js
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Axios
- React Router

## Project Structure

- server: Backend application and database configuration
- todo-ui: Frontend application
- README.md: Project configuration and instructions

## Backend Configuration

Create a .env file inside the server folder.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskdb
JWT_SECRET=your_generated_secret
UI_URI=http://localhost:5173
```

Use your MongoDB Atlas connection string if using
a cloud database.

Generate a random JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Frontend Configuration

Create a .env file inside the todo-ui folder.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Backend

```bash
cd server
npm install
npm run dev
```

## Running the Frontend

Open another terminal.

```bash
cd todo-ui
npm install
npm run dev
```

Open http://localhost:5173 in a web browser.

## Database Initialization

The backend uses Mongoose to establish a connection
with MongoDB.

After successful initialization, the terminal displays
messages similar to:

MongoDB Connected: <database host>
Server running on port 5000

The users and tasks collections are created when
records are saved.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/tasks | Retrieve user tasks |
| GET | /api/tasks/:id | Retrieve a single task |
| POST | /api/tasks | Create a task |
| PATCH | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Authentication

JWT authentication protects all task-related API
endpoints. Tokens are stored temporarily in memory
and attached to API requests through the Authorization
header.

Refreshing the browser requires the user to log in again.

Each user can access only their own tasks.

## Application Features

- User registration and login
- JWT authentication
- Protected dashboard
- Create, read, update, and delete tasks
- Task completion status
- Task statistics
- Loading skeletons
- Error and success notifications
- MongoDB database integration
- Responsive user interface

## Security

Environment variables contain confidential configuration
information and must not be uploaded to GitHub.