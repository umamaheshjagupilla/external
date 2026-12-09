# Library Book Management System

A full-stack web application for managing library book records.

## Technologies Used

- Frontend: React JS, CSS, Webpack
- Backend: Node.js, Express.js
- Database: MySQL
- API Integration: Axios and REST API

## Functional Requirements

1. Book Entry Form
2. MySQL Database Storage
3. Responsive Book Records Table
4. Update and Delete Books
5. Search Books by Title
6. Dashboard Statistics
7. REST API Integration and GitHub Repository

## How to Run

1. Execute `backend/database.sql` in MySQL.
2. Create a `.env` file inside the backend folder with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT and PORT.
3. Run `npm install` inside the backend folder.
4. Start the backend using `node server.js`.
5. Run `npm install` inside the frontend folder.
6. Start the frontend using `npm start`.

## Application URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/books | Display all books |
| POST | /api/books | Add a book |
| GET | /api/books/:id | Get a single book |
| PUT | /api/books/:id | Update a book |
| DELETE | /api/books/:id | Delete a book |
| GET | /api/books?search=title | Search books |
| GET | /api/stats | Dashboard statistics |