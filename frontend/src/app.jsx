import React, { useState, useEffect } from "react";
import axios from "axios";
import "./app.css";

const API = "http://localhost:5000/api/books";
const STATS_API = "http://localhost:5000/api/stats";

const initial = {
    book_id: "",
    title: "",
    author: "",
    category: "",
    status: "Available"
};

// Dashboard Functional Component
function Dashboard({ stats }) {
    return (
        <div className="dashboard">

            <div className="stat-card total">
                <h3>Total Books</h3>
                <h2>{stats.total}</h2>
            </div>

            <div className="stat-card available-card">
                <h3>Available Books</h3>
                <h2>{stats.available}</h2>
            </div>

            <div className="stat-card issued-card">
                <h3>Issued Books</h3>
                <h2>{stats.issued}</h2>
            </div>

        </div>
    );
}

// Main Functional Component
function App() {

    const [book, setBook] = useState(initial);
    const [books, setBooks] = useState([]);
    const [editing, setEditing] = useState(false);
    const [search, setSearch] = useState("");
    const [refresh, setRefresh] = useState(0);

    const [stats, setStats] = useState({
        total: 0,
        available: 0,
        issued: 0
    });

    // Fetch and Search Books
    useEffect(() => {
        let active = true;

        const timer = setTimeout(async () => {
            try {
                const res = await axios.get(API, {
                    params: { search }
                });

                if (active) {
                    setBooks(res.data);
                }
            } catch (error) {
                if (active) {
                    alert("Unable to fetch books!");
                }
            }
        }, 250);

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [search, refresh]);

    // Fetch Dashboard Statistics
    useEffect(() => {
        let active = true;

        axios.get(STATS_API)
            .then(res => {
                if (active) setStats(res.data);
            })
            .catch(error => {
                console.error("Unable to fetch statistics!");
            });

        return () => {
            active = false;
        };
    }, [refresh]);

    // Handle Input Changes
    const handleChange = (e) => {
        setBook({
            ...book,
            [e.target.name]: e.target.value
        });
    };

    // Reset Form
    const resetForm = () => {
        setBook(initial);
        setEditing(false);
    };

    // Add and Update Book
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let res;

            if (editing) {
                res = await axios.put(
                    `${API}/${encodeURIComponent(book.book_id)}`,
                    book
                );
            } else {
                res = await axios.post(API, book);
            }

            alert(res.data.message);
            resetForm();
            setRefresh(r => r + 1);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to save book!"
            );
        }
    };

    // Edit Book
    const handleEdit = (b) => {
        setBook({ ...b });
        setEditing(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete Book
    const handleDelete = async (id) => {

        if (!window.confirm(
            "Are you sure you want to delete this book?"
        )) return;

        try {
            const res = await axios.delete(
                `${API}/${encodeURIComponent(id)}`
            );

            alert(res.data.message);

            if (editing && book.book_id === id) {
                resetForm();
            }

            setRefresh(r => r + 1);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete book!"
            );
        }
    };

    return (
        <div className="container">

            <h1>Library Management System</h1>

            {/* Dashboard */}
            <Dashboard stats={stats} />

            {/* Book Entry Form */}
            <form onSubmit={handleSubmit}>

                <h2>
                    {editing
                        ? "Edit Book Details"
                        : "Add Book Details"}
                </h2>

                <label htmlFor="book_id">Book ID</label>
                <input
                    id="book_id"
                    name="book_id"
                    placeholder="Enter Book ID"
                    value={book.book_id}
                    onChange={handleChange}
                    disabled={editing}
                    maxLength={50}
                    required
                />

                <label htmlFor="title">Book Title</label>
                <input
                    id="title"
                    name="title"
                    placeholder="Enter Book Title"
                    value={book.title}
                    onChange={handleChange}
                    maxLength={255}
                    required
                />

                <label htmlFor="author">Author</label>
                <input
                    id="author"
                    name="author"
                    placeholder="Enter Author Name"
                    value={book.author}
                    onChange={handleChange}
                    maxLength={150}
                    required
                />

                <label htmlFor="category">Category</label>
                <input
                    id="category"
                    name="category"
                    placeholder="Enter Category"
                    value={book.category}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label htmlFor="status">Availability Status</label>
                <select
                    id="status"
                    name="status"
                    value={book.status}
                    onChange={handleChange}
                >
                    <option>Available</option>
                    <option>Issued</option>
                </select>

                <div className="buttons">

                    <button type="submit">
                        {editing ? "Update Book" : "Add Book"}
                    </button>

                    <button
                        type="button"
                        className="reset-btn"
                        onClick={resetForm}
                    >
                        {editing ? "Cancel" : "Reset"}
                    </button>

                </div>

            </form>

            <h2 className="table-heading">Book Records</h2>

            {/* Search Box */}
            <div className="search-box">

                <input
                    type="text"
                    aria-label="Search by Book Title"
                    placeholder="Search by Book Title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <button onClick={() => setSearch("")}>
                    Clear
                </button>

            </div>

            {/* Responsive Book Table */}
            <div className="table-container">

                <table>

                    <thead>
                        <tr>
                            <th>Book ID</th>
                            <th>Book Title</th>
                            <th>Author</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {books.length === 0 ? (

                            <tr>
                                <td colSpan="6" className="empty">
                                    {search
                                        ? "No matching books found"
                                        : "No books found"}
                                </td>
                            </tr>

                        ) : books.map((b) => (

                            <tr key={b.book_id}>

                                <td>{b.book_id}</td>
                                <td>{b.title}</td>
                                <td>{b.author}</td>
                                <td>{b.category}</td>

                                <td className={b.status.toLowerCase()}>
                                    {b.status}
                                </td>

                                <td>
                                    <div className="actions">

                                        <button
                                            className="edit-btn"
                                            onClick={() => handleEdit(b)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                handleDelete(b.book_id)}
                                        >
                                            Delete
                                        </button>

                                    </div>
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default App;