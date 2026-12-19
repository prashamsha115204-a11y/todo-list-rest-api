# ToDoApp - Full-Stack Task Management Application

## Project Description

ToDoApp is a full-stack web application developed using React.js,
Node.js, Express.js, MongoDB, and Mongoose.

The application allows users to register, log in, create tasks,
view saved tasks, update task information, mark tasks as completed,
and delete tasks.

JWT authentication protects the dashboard and ensures that users
can access only their own tasks.

## Technologies Used

- React.js
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Axios
- React Router
- Postman

## Project Structure

- server/ - Backend application
- todo-ui/ - Frontend application
- README.md - Project documentation

## Backend Configuration

Create a .env file inside the server directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskdb
JWT_SECRET=your_generated_secret
UI_URI=http://localhost:5173
```

If using MongoDB Atlas, replace MONGO_URI with your existing
database connection string.

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Frontend Configuration

Create a .env file inside the todo-ui directory.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Backend

Open the first terminal and run:

```bash
cd server
npm install
npm run dev
```

## Running the Frontend

Open a second terminal and run:

```bash
cd todo-ui
npm install
npm run dev
```

Open the application in your browser:

http://localhost:5173

## Database Initialization

The backend establishes a connection to MongoDB using Mongoose.

After a successful connection, the terminal displays:

```text
MongoDB Connected: <database host>
Server running on port 5000
```

Database Name: taskdb

Collections:

- users
- tasks

User accounts and task information are permanently stored
in MongoDB.

## Authentication

The application uses JWT authentication.

- Users can register and log in.
- Passwords are hashed using bcrypt.
- JWT tokens are generated after successful login.
- Tokens are temporarily stored in application memory.
- Axios attaches the Bearer token to protected API requests.
- Unauthorized users are redirected to the login page.
- Users can access only their own tasks.
- Refreshing the browser requires users to log in again.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/tasks | Create a task |
| GET | /api/tasks | Retrieve user tasks |
| GET | /api/tasks/:id | Retrieve a single task |
| PATCH | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

All task-related API endpoints require a valid JWT.

## Filtering

To retrieve completed tasks:

GET /api/tasks?completed=true

To retrieve pending tasks:

GET /api/tasks?completed=false

## Application Features

- User registration and login
- JWT authentication
- Protected dashboard
- Task creation
- Task retrieval
- Task editing
- Task deletion
- Task completion status
- Dashboard statistics
- Loading skeletons
- Error and success notifications
- MongoDB database integration
- Responsive pink-and-white interface

## Application Addresses

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Security

Confidential environment variables and database credentials
must not be uploaded to GitHub.

The .env and node_modules folders are excluded from
version control.