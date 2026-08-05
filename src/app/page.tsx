"use client";

import "./books.css"; 
import { useState, useEffect } from "react";


export default function Home() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState("az");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 5;
  const [maxResults, setMaxResults] = useState("");
  const searchBooks = async () => {
  try {
    const response = await fetch(
      `https://localhost:7170/api/internal/books?query=${query}&page=${page}&maxResults=${maxResults}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch");
    }

    const data = await response.json();

    setBooks(data.items);
    setTotalItems(data.totalItems);
  }
  catch (error) {
    console.error(error);
  }
};

  useEffect(() => {
  if (query) {
    searchBooks();
  }
}, [page, maxResults]);

  const nextPage = () => {
  setPage((prev) => prev + 1);
  };

  const previousPage = () => {
  if (page > 1) {
    setPage((prev) => prev - 1);
  }
  };

  const sortedBooks = [...books].sort((a, b) => {
  const titleA = a.title || "";
  const titleB = b.title || "";

  if (viewMode === "za") {
    return titleB.localeCompare(titleA);
  }

  return titleA.localeCompare(titleB);
  });

  const groupedBooks = sortedBooks.reduce((groups, book) => {
  let key = "Uncategorized";

  if (viewMode === "author") {
    key =
      book.authors?.[0] || "Unknown Author";
  }
  else if (viewMode === "category") {
    key =
      book.categories?.[0] ||
      "Uncategorized";
  }
  else if (viewMode === "language") {
    key =
      book.language || "Unknown";
  }

  if (!groups[key]) {
    groups[key] = [];
  }

  groups[key].push(book);

  return groups;
}, {} as Record<string, any[]>);

const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <main className="container">
      <div className="searchSection">
  <h1>Google Books Search</h1>

  <div className="searchControls">
    <input
      className="searchInput"
      type="text"
      placeholder="Enter a book title..."
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />

    <button
      className="searchButton"
      onClick={searchBooks}
    >
      Search
    </button>

    <select
      className="viewSelect"
      value={viewMode}
      onChange={(e) => setViewMode(e.target.value)}
    >
      <option value="az">Title A-Z</option>
      <option value="za">Title Z-A</option>
      <option value="author">Group by Author</option>
      <option value="category">Group by Category</option>
      <option value="language">Group by Language</option>
    </select>
    
    <div className="pageSizeContainer">
      
      <input
        className="pageSizeInput"
        type="number"
        min="1"
        placeholder="Number of books"
        value={maxResults}
        onChange={(e) => {
          setMaxResults(e.target.value);
          setPage(1);
        }}
      />
    </div>
  </div>
</div>


{viewMode === "az" || viewMode === "za" ? (
  <div className="resultsGrid">
    {sortedBooks.map((book, index) => (
      <div className="bookCard" key={index}>
        <h3>{book.title}</h3>

        <p className="author">
          {book.authors?.join(", ") || "Unknown Author"}
        </p>

        <p className="language">
          {book.language?.toUpperCase()}
        </p>

        <p className="description">
          {book.description
          ? book.description.substring(0, 200) + "..."
          : "No description available"}
        </p>
      </div>
    ))}
  </div>
) : (
  Object.entries(groupedBooks).map(
  ([group, books]) => (
    <div key={group}>
      <h2 className="groupTitle">{group}</h2>

      <div className="resultsGrid">
        {(books as any[]).map((book, index) => (
          <div className="bookCard" key={index}>

            {book.title !== book.language ? (
              <h3>{book.title}</h3>
            ) : null}

            <p className="author">
              {book.authors?.join(", ") || "Unknown Author"}
            </p>

            <p className="language">
              {book.language?.toUpperCase()}
            </p>
          </div>
        ))}
      </div>
    </div>
  ))
)}

<div className="pagination">
      <button
        onClick={previousPage}
        disabled={page === 1}
      >
        Previous
      </button>

      <span style={{ margin: "0 10px" }}>
        Page {page} of {totalPages}
      </span>

      <button
        onClick={nextPage}
        disabled={page * pageSize >= totalItems}
      >
        Next
      </button>
    </div>

    </main>
  );
}