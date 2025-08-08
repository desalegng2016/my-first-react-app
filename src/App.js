import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

//const API_URL = "http://localhost:8000/api/books/";  //Change localhost to your IP if needed
//const API_URL = "http://10.13.3.248:8000/api/books/";
const API_URL = "http://10.13.3.248:8000/api/books/";

function App() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [books, setBooks] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 2000);
  };

  const fetchBooks = async () => {
    try {
      const response = await axios.get(API_URL);
      setBooks(response.data);
    } catch (error) {
      console.error("Failed to fetch books:", error);
    }
  };

  const handleAddBook = async () => {
    if (title.trim() === '' || author.trim() === '') return;

    const newBook = { title, author };

    try {
      if (isEditing) {
        const bookId = books[currentIndex].id;
        await axios.put(`${API_URL}${bookId}/`, newBook);
        showToast('✅ Book updated');
        setIsEditing(false);
        setCurrentIndex(null);
      } else {
        await axios.post(API_URL, newBook);
        showToast('✅ Book added');
      }
      setTitle('');
      setAuthor('');
      fetchBooks();
    } catch (error) {
      console.error("Error saving book:", error);
    }
  };

  const handleEdit = (index) => {
    setTitle(books[index].title);
    setAuthor(books[index].author);
    setIsEditing(true);
    setCurrentIndex(index);
  };

  const confirmDelete = (index) => {
    setBookToDelete(index);
    setShowConfirm(true);
  };

  const handleDeleteConfirmed = async () => {
    const bookId = books[bookToDelete].id;
    try {
      await axios.delete(`${API_URL}${bookId}/`);
      showToast('🗑️ Book deleted');
      fetchBooks();
      setShowConfirm(false);
      setBookToDelete(null);
    } catch (error) {
      console.error("Error deleting book:", error);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirm(false);
    setBookToDelete(null);
  };

  return (
    <div className="container">
      <h1>📚 Book List</h1>
      <div className="form">
        <input
          type="text"
          placeholder="Book Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <button onClick={handleAddBook}>
          {isEditing ? 'Update' : 'Add'}
        </button>
      </div>

      <ul className="book-list">
        {books.map((book, index) => (
          <li key={book.id} className="book-item">
            <div>
              <strong>{book.title}</strong> <span>by {book.author}</span>
            </div>
            <div className="buttons">
              <button className="edit" onClick={() => handleEdit(index)}>
                Edit
              </button>
              <button className="delete" onClick={() => confirmDelete(index)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* Confirm Delete Modal */}
      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <p>Are you sure you want to delete this book?</p>
            <div className="modal-buttons">
              <button className="delete" onClick={handleDeleteConfirmed}>Yes, Delete</button>
              <button className="edit" onClick={handleCancelDelete}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Message */}
      {toastMessage && <div className="toast">{toastMessage}</div>}
    </div>
  );
}

export default App;
