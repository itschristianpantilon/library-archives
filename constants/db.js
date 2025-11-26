import * as SQLite from "expo-sqlite";

let db;

export const initDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync("library.db");
  }

  // Create library table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      author TEXT,
      yearPublished TEXT,
      type TEXT,
      path TEXT,
      uploadDate TEXT,
      publisher TEXT
    );
  `);

  // Add publisher column to existing tables (if upgrading from old schema)
  try {
    await db.execAsync(`ALTER TABLE library ADD COLUMN publisher TEXT;`);
    console.log("✅ Publisher column added to library table");
  } catch (error) {
    // Column already exists, ignore error
    if (!error.message.includes("duplicate column name")) {
      console.log("Publisher column already exists or error:", error.message);
    }
  }

  // Create users table for authentication
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    );
  `);

  // Initialize admin user if not exists
  await initAdminUser();
};

export const addFile = async ({ title, author, yearPublished, type, path, uploadDate, publisher }) => {
  if (!db) db = await SQLite.openDatabaseAsync("library.db");

  await db.runAsync(
    "INSERT INTO library (title, author, yearPublished, type, path, uploadDate, publisher) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, author, yearPublished, type, path, uploadDate, publisher || ""]
  );
};

export const getFiles = async () => {
  if (!db) db = await SQLite.openDatabaseAsync("library.db");

  return await db.getAllAsync("SELECT * FROM library");
};

export const deleteFile = async (id) => {
  if (!db) db = await SQLite.openDatabaseAsync("library.db");

  await db.runAsync("DELETE FROM library WHERE id = ?", [id]);
};

// ==================== AUTHENTICATION FUNCTIONS ====================

// Initialize admin user (embedded credentials)
export const initAdminUser = async () => {
  if (!db) db = await SQLite.openDatabaseAsync("library.db");

  // Check if admin user already exists
  const existingAdmin = await db.getFirstAsync(
    "SELECT * FROM users WHERE username = ?",
    ["admin"]
  );

  // Only create admin if it doesn't exist
  if (!existingAdmin) {
    await db.runAsync(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      ["SLSU Library", "SLSUADMIN", "admin"]
    );
    console.log("✅ Admin user created: username=SLSU Library, password=SLSUADMIN");
  }
};

// Authenticate user
export const authenticateUser = async (username, password) => {
  if (!db) db = await SQLite.openDatabaseAsync("library.db");

  const user = await db.getFirstAsync(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password]
  );

  if (user) {
    return { success: true, role: user.role, username: user.username };
  } else {
    return { success: false, role: null, username: null };
  }
};
