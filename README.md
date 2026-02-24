# 🗂️ Note CRUD Backend

A RESTful API backend for a note-taking application.
This service provides full **CRUD (Create, Read, Update, Delete)** functionality for managing notes.

Designed to integrate seamlessly with a frontend application such as `notes-frontend`.

---

## 🚀 Features

- 📌 Create a new note
- 📄 Get all notes
- 🔍 Get a single note by ID
- ✏️ Update an existing note
- 🗑️ Delete a note
- 🌐 RESTful API structure
- 📦 JSON-based request & response

---

## 🛠 Tech Stack

> Adjust this section based on your actual implementation.

| Technology | Purpose |
|------------|----------|
| Node.js | Runtime |
| Express.js | Web framework |
| Database (MongoDB / PostgreSQL / MySQL) | Data storage |
| ORM / ODM (Prisma / Mongoose) | Database management |
| dotenv | Environment configuration |
| CORS | Cross-origin handling |

---

## 📂 Project Structure

```
note-crud-backend/
├── src/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   └── app.js
├── .env
├── package.json
└── server.js
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/Fadlirmn/note-crud-backend.git
cd note-crud-backend
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Setup Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
DATABASE_URL=your_database_connection_string
```

Adjust variables according to your configuration.

### 4️⃣ Run Development Server

```bash
npm run dev
```

or

```bash
npm start
```

Server will run on:

```
http://localhost:5000
```

---

## 📡 API Endpoints

### 🔹 Create Note

```
POST /api/notes
```

**Request Body:**

```json
{
  "title": "My Note",
  "content": "This is a note"
}
```

---

### 🔹 Get All Notes

```
GET /api/notes
```

---

### 🔹 Get Note By ID

```
GET /api/notes/:id
```

---

### 🔹 Update Note

```
PUT /api/notes/:id
```

**Request Body:**

```json
{
  "title": "Updated Title",
  "content": "Updated Content"
}
```

---

### 🔹 Delete Note

```
DELETE /api/notes/:id
```

---

## 🧪 Example JSON Response

```json
{
  "id": "65d123abc",
  "title": "Sample Note",
  "content": "Hello world",
  "createdAt": "2026-02-24T10:00:00Z",
  "updatedAt": "2026-02-24T10:00:00Z"
}
```

---

## 🔗 Frontend Integration

To connect this backend with a frontend application:

- Ensure CORS is enabled
- Configure the correct API base URL in frontend
- Make sure the backend server is running before making requests

---

## 🔐 Future Improvements

- 🔑 JWT Authentication
- 👤 Multi-user support
- 🏷️ Note categories / tags
- 🔎 Search functionality
- 🧪 Unit & integration testing
- 🐳 Docker support
- 🚀 CI/CD pipeline

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Developed by **Fadlirmn**

If you find this project useful, consider giving it a ⭐ on GitHub!

