const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Test Backend
app.get("/", (req, res) => {
    res.send("Library Backend is working successfully!");
});

// Validate Book Details
function validBook(book) {
    return book &&
        [book.title, book.author, book.category].every(
            v => typeof v === "string" && v.trim()
        ) && ["Available", "Issued"].includes(book.status);
}

// Add Book
app.post("/api/books", async (req, res) => {
    const { book_id, title, author, category, status } = req.body || {};

    if (!validBook(req.body) ||
        typeof book_id !== "string" || !book_id.trim()) {
        return res.status(400).json({
            message: "Enter valid book details!"
        });
    }

    try {
        await db.execute(
            `INSERT INTO books
            (book_id, title, author, category, status)
            VALUES (?, ?, ?, ?, ?)`,
            [book_id.trim(), title.trim(), author.trim(),
             category.trim(), status]
        );

        res.status(201).json({
            message: "Book added successfully!"
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Book ID already exists!"
            });
        }

        console.error(error);
        res.status(500).json({
            message: "Database error!"
        });
    }
});

// Display and Search Books
app.get("/api/books", async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();

        const [rows] = await db.execute(
            `SELECT * FROM books
             WHERE LOCATE(LOWER(?), LOWER(title)) > 0
             ORDER BY book_id`,
            [search]
        );

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch books!"
        });
    }
});

// Get Single Book
app.get("/api/books/:id", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM books WHERE book_id=?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch book!"
        });
    }
});

// Update Book
app.put("/api/books/:id", async (req, res) => {
    const { title, author, category, status } = req.body || {};

    if (!validBook(req.body)) {
        return res.status(400).json({
            message: "Enter valid book details!"
        });
    }

    try {
        const [result] = await db.execute(
            `UPDATE books
             SET title=?, author=?, category=?, status=?
             WHERE book_id=?`,
            [title.trim(), author.trim(), category.trim(),
             status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        res.json({
            message: "Book updated successfully!"
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to update book!"
        });
    }
});

// Delete Book
app.delete("/api/books/:id", async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM books WHERE book_id=?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        res.json({
            message: "Book deleted successfully!"
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to delete book!"
        });
    }
});

// Dashboard Statistics
app.get("/api/stats", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COUNT(CASE WHEN status = 'Available'
                    THEN 1 END) AS available,
                COUNT(CASE WHEN status = 'Issued'
                    THEN 1 END) AS issued
            FROM books
        `);

        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch statistics!"
        });
    }
});

// Start Server
async function start() {
    try {
        await db.query("SELECT 1");

        console.log("MySQL connected successfully!");

        app.listen(5000, "localhost", () => {
            console.log("Server running on http://localhost:5000");
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
    }
}

start();