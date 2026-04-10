// api/index.js — Vercel Serverless Function
const { movies, uuidv4 } = require("../lib/store");

const VALID_GENRES = [
  "Action", "Comedy", "Crime", "Drama", "Horror",
  "Romance", "Sci-Fi", "Thriller", "Animation", "Documentary", "Other",
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body, null, 2));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function validateMovie(body, partial = false) {
  const errors = [];

  if (!partial || body.title !== undefined) {
    if (!body.title || typeof body.title !== "string" || !body.title.trim())
      errors.push("title must be a non-empty string");
  }

  if (!partial || body.genre !== undefined) {
    if (!body.genre || !VALID_GENRES.includes(body.genre))
      errors.push(`genre must be one of: ${VALID_GENRES.join(", ")}`);
  }

  if (!partial || body.rating !== undefined) {
    const r = Number(body.rating);
    if (isNaN(r) || r < 1 || r > 5 || !Number.isInteger(r))
      errors.push("rating must be an integer between 1 and 5");
  }

  if (!partial || body.recommended !== undefined) {
    if (typeof body.recommended !== "boolean")
      errors.push("recommended must be a boolean (true or false)");
  }

  return errors;
}

// ─── Router ─────────────────────────────────────────────────────────────────

module.exports = async function handler(req, res) {
  // CORS preflight
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return send(res, 204, {});
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname.replace(/\/$/, "") || "/";
  const method = req.method.toUpperCase();

  // Strip /api prefix if present
  const path = pathname.replace(/^\/api/, "") || "/";

  // Match /movies/:id
  const movieIdMatch = path.match(/^\/movies\/([^/]+)$/);
  const id = movieIdMatch ? movieIdMatch[1] : null;

  try {
    // ── GET /movies ────────────────────────────────────────────────────────
    if (method === "GET" && path === "/movies") {
      const ratingParam = url.searchParams.get("rating");
      const genreParam = url.searchParams.get("genre");
      const recommendedParam = url.searchParams.get("recommended");
      const sortParam = url.searchParams.get("sort") || "createdAt";
      const orderParam = url.searchParams.get("order") || "desc";

      let result = [...movies];

      if (ratingParam !== null) {
        const r = Number(ratingParam);
        if (isNaN(r) || r < 1 || r > 5)
          return send(res, 400, { error: "rating filter must be between 1 and 5" });
        result = result.filter((m) => m.rating === r);
      }

      if (genreParam) {
        result = result.filter(
          (m) => m.genre.toLowerCase() === genreParam.toLowerCase()
        );
      }

      if (recommendedParam !== null) {
        const bool = recommendedParam === "true";
        result = result.filter((m) => m.recommended === bool);
      }

      // Sort
      result.sort((a, b) => {
        const aVal = a[sortParam] ?? "";
        const bVal = b[sortParam] ?? "";
        return orderParam === "asc"
          ? aVal > bVal ? 1 : -1
          : aVal < bVal ? 1 : -1;
      });

      return send(res, 200, {
        success: true,
        count: result.length,
        filters: { rating: ratingParam, genre: genreParam, recommended: recommendedParam },
        data: result,
      });
    }

    // ── POST /movies ───────────────────────────────────────────────────────
    if (method === "POST" && path === "/movies") {
      let body;
      try {
        body = await parseBody(req);
      } catch {
        return send(res, 400, { error: "Invalid JSON in request body" });
      }

      const errors = validateMovie(body, false);
      if (errors.length)
        return send(res, 422, { error: "Validation failed", details: errors });

      const movie = {
        id: uuidv4(),
        title: body.title.trim(),
        genre: body.genre,
        rating: Number(body.rating),
        recommended: body.recommended,
        createdAt: new Date().toISOString(),
        updatedAt: null,
      };

      movies.push(movie);
      return send(res, 201, { success: true, data: movie });
    }

    // ── PATCH /movies/:id ─────────────────────────────────────────────────
    if (method === "PATCH" && id) {
      const idx = movies.findIndex((m) => m.id === id);
      if (idx === -1)
        return send(res, 404, { error: `Movie with id "${id}" not found` });

      let body;
      try {
        body = await parseBody(req);
      } catch {
        return send(res, 400, { error: "Invalid JSON in request body" });
      }

      if (!Object.keys(body).length)
        return send(res, 400, { error: "Request body must include at least one field to update" });

      const errors = validateMovie(body, true);
      if (errors.length)
        return send(res, 422, { error: "Validation failed", details: errors });

      const allowed = ["title", "genre", "rating", "recommended"];
      allowed.forEach((key) => {
        if (body[key] !== undefined) {
          movies[idx][key] =
            key === "title" ? body[key].trim() :
            key === "rating" ? Number(body[key]) :
            body[key];
        }
      });
      movies[idx].updatedAt = new Date().toISOString();

      return send(res, 200, { success: true, data: movies[idx] });
    }

    // ── DELETE /movies/:id ────────────────────────────────────────────────
    if (method === "DELETE" && id) {
      const idx = movies.findIndex((m) => m.id === id);
      if (idx === -1)
        return send(res, 404, { error: `Movie with id "${id}" not found` });

      const [deleted] = movies.splice(idx, 1);
      return send(res, 200, {
        success: true,
        message: `"${deleted.title}" has been deleted`,
        data: deleted,
      });
    }

    // ── API root ──────────────────────────────────────────────────────────
    if (method === "GET" && path === "/") {
      return send(res, 200, {
        name: "CineMate API",
        version: "1.0.0",
        description: "Movie Recommendations REST API",
        endpoints: [
          { method: "GET",    path: "/api/movies",             description: "List all movies. Filter: ?rating=1-5&genre=&recommended=true|false" },
          { method: "POST",   path: "/api/movies",             description: "Create a new movie" },
          { method: "PATCH",  path: "/api/movies/:id",         description: "Update a movie partially" },
          { method: "DELETE", path: "/api/movies/:id",         description: "Delete a movie" },
        ],
        schema: {
          title: "string (required)",
          genre: `enum: ${VALID_GENRES.join(" | ")}`,
          rating: "integer 1–5 (required)",
          recommended: "boolean (required)",
        },
      });
    }

    // ── 404 fallthrough ───────────────────────────────────────────────────
    return send(res, 404, { error: `Cannot ${method} ${path}` });

  } catch (err) {
    console.error(err);
    return send(res, 500, { error: "Internal server error", message: err.message });
  }
};
