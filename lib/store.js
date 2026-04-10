// lib/store.js — in-memory store with seed data
// On Vercel serverless, this resets per cold start.
// For persistence, swap `movies` with a DB (e.g. Vercel KV / PlanetScale).

const { v4: uuidv4 } = require("uuid");

const movies = [
  {
    id: uuidv4(),
    title: "The Godfather",
    genre: "Crime",
    rating: 5,
    recommended: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: "Inception",
    genre: "Sci-Fi",
    rating: 4,
    recommended: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: "Morbius",
    genre: "Action",
    rating: 2,
    recommended: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: "Interstellar",
    genre: "Sci-Fi",
    rating: 5,
    recommended: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: "The Notebook",
    genre: "Romance",
    rating: 3,
    recommended: false,
    createdAt: new Date().toISOString(),
  },
];

module.exports = { movies, uuidv4 };
