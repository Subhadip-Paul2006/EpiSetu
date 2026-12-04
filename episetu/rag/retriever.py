"""SQLite FTS5 baseline with an optional 512-dimensional embedding seam."""

import sqlite3
from contextlib import closing
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol, Sequence


class Embedder(Protocol):
    def embed(self, text: str) -> Sequence[float]: ...


@dataclass(frozen=True)
class Hit:
    document_id: str
    content: str
    score: float


class LocalRetriever:
    def __init__(self, path: Path, embedder: Embedder | None = None) -> None:
        self.path = path
        self.embedder = embedder

    def initialize(self) -> None:
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("CREATE VIRTUAL TABLE IF NOT EXISTS documents USING fts5(document_id UNINDEXED, content)")

    def add(self, document_id: str, content: str) -> None:
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("INSERT INTO documents (document_id, content) VALUES (?, ?)", (document_id, content))

    def search(self, query: str, limit: int = 5) -> list[Hit]:
        if not query.strip() or limit < 1:
            return []
        with closing(sqlite3.connect(self.path)) as db, db:
            rows = db.execute(
                "SELECT document_id, content, bm25(documents) FROM documents WHERE documents MATCH ? ORDER BY bm25(documents) LIMIT ?",
                (query, limit),
            ).fetchall()
        return [Hit(str(row[0]), str(row[1]), float(row[2])) for row in rows]
