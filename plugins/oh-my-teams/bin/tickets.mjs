/** Registers and reads tickets in the current repository's shared SQLite database. */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const help = `Usage: node tickets.mjs <command>

  create <title> <author> <session-id>
  comment <ticket-id> <body> <author> <session-id>
  attach <ticket|comment> <parent-id> <path> <author> <session-id> [commit-sha]
  list
  show <ticket-id>
  --help

Run from a Git checkout with Node.js 22.13 or later. Results are JSON.`;

const schema = `
  CREATE TABLE tickets (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    session_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  ) STRICT;
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id),
    body TEXT NOT NULL,
    author TEXT NOT NULL,
    session_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  ) STRICT;
  CREATE TABLE files (
    id INTEGER PRIMARY KEY,
    ticket_id INTEGER REFERENCES tickets(id),
    comment_id INTEGER REFERENCES comments(id),
    path TEXT NOT NULL,
    commit_sha TEXT,
    author TEXT NOT NULL,
    session_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    CHECK ((ticket_id IS NULL) <> (comment_id IS NULL))
  ) STRICT;
  CREATE INDEX comments_ticket ON comments(ticket_id);
  CREATE INDEX files_ticket ON files(ticket_id);
  CREATE INDEX files_comment ON files(comment_id);
  PRAGMA user_version = 1;
`;

function initialize(db) {
  db.exec("PRAGMA busy_timeout = 5000");
  const version = db.prepare("PRAGMA user_version");
  if (version.get().user_version === 1) return;

  db.exec("BEGIN IMMEDIATE");
  // Check again after acquiring the writer lock, in case another process initialized it.
  const { user_version: current } = version.get();
  if (current === 0) db.exec(schema);
  else if (current !== 1)
    throw new Error(`Unsupported ticket database version: ${current}`);
  db.exec("COMMIT");
}

function id(value) {
  const number = Number(value);
  if (!/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(number)) {
    throw new Error("Expected a positive integer ID.");
  }
  return number;
}

function show(db, ticketId) {
  db.exec("BEGIN");
  const ticket = db.prepare("SELECT * FROM tickets WHERE id = ?").get(ticketId);
  if (!ticket) throw new Error(`Ticket ${ticketId} was not found.`);
  const comments = db
    .prepare("SELECT * FROM comments WHERE ticket_id = ? ORDER BY id")
    .all(ticketId);
  const files = db
    .prepare(
      `
    SELECT files.* FROM files
    LEFT JOIN comments ON comments.id = files.comment_id
    WHERE files.ticket_id = ? OR comments.ticket_id = ?
    ORDER BY files.id
  `,
    )
    .all(ticketId, ticketId);
  db.exec("COMMIT");
  return { ...ticket, comments, files };
}

function attach(db, [parent, value, path, author, session, sha = null], now) {
  if (parent !== "ticket" && parent !== "comment")
    throw new Error("Expected ticket or comment as the file parent.");
  if (sha !== null) {
    if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(sha))
      throw new Error("Expected a full Git commit SHA.");
    if (
      path.split("/").some((part) => ["", ".", ".."].includes(part)) ||
      /^[A-Z]:[\\/]/i.test(path)
    ) {
      throw new Error(
        "A Git file requires a repository-relative path using forward slashes.",
      );
    }
  }
  const parentId = id(value);
  return db
    .prepare(
      `
    INSERT INTO files (ticket_id, comment_id, path, commit_sha, author, session_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *
  `,
    )
    .get(
      parent === "ticket" ? parentId : null,
      parent === "comment" ? parentId : null,
      path,
      sha,
      author,
      session,
      now,
    );
}

const commands = new Map([
  [
    "create",
    [
      3,
      3,
      (db, args, now) =>
        db
          .prepare(
            "INSERT INTO tickets (title, author, session_id, created_at) VALUES (?, ?, ?, ?) RETURNING *",
          )
          .get(...args, now),
    ],
  ],
  [
    "comment",
    [
      4,
      4,
      (db, [value, ...args], now) =>
        db
          .prepare(
            "INSERT INTO comments (ticket_id, body, author, session_id, created_at) VALUES (?, ?, ?, ?, ?) RETURNING *",
          )
          .get(id(value), ...args, now),
    ],
  ],
  ["attach", [5, 6, attach]],
  [
    "list",
    [0, 0, (db) => db.prepare("SELECT * FROM tickets ORDER BY id").all()],
  ],
  ["show", [1, 1, (db, [value]) => show(db, id(value))]],
]);

async function main([command, ...args]) {
  if (command === undefined || command === "--help") {
    console.log(help);
    return;
  }

  const entry = commands.get(command);
  if (!entry) throw new Error("Unknown command. Run with --help for usage.");
  const [min, max, run] = entry;
  if (
    args.length < min ||
    args.length > max ||
    args.some((arg) => !arg.trim())
  ) {
    throw new Error(
      `Invalid arguments for ${command}. Run with --help for usage.`,
    );
  }

  const { DatabaseSync } = await import("node:sqlite");
  const commonDir = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  ).replace(/\r?\n$/, "");
  const directory = join(commonDir, ".omt");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(directory, "teams.sqlite"), {
    enableForeignKeyConstraints: true,
  });
  try {
    initialize(db);
    const result = run(db, args, new Date().toISOString());
    console.log(JSON.stringify(result, null, 2));
  } finally {
    // Closing also rolls back any transaction left open by a failed command.
    db.close();
  }
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(`tickets: ${error.message}`);
  process.exitCode = 1;
}
