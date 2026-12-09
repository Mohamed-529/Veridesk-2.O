from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import List, Optional

from .schemas import EvidencePassage, TrustStatus

DB_PATH = Path(__file__).resolve().parent.parent / "veridesk.db"


def get_connection(db_path: Optional[Path] = None) -> sqlite3.Connection:
    path = db_path or DB_PATH
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Optional[Path] = None) -> None:
    conn = get_connection(db_path)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS evidence_passages (
                passage_id TEXT PRIMARY KEY,
                document_id TEXT NOT NULL,
                company_id TEXT NOT NULL,
                source_type TEXT NOT NULL,
                event_time TEXT NOT NULL,
                text TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                trust_status TEXT NOT NULL,
                trust_score REAL NOT NULL,
                quarantine_reason TEXT,
                isolated_payload TEXT
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS audit_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                company_id TEXT NOT NULL,
                event_type TEXT NOT NULL,
                detail TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS forecast_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                company_id TEXT NOT NULL,
                probability_pct INTEGER NOT NULL,
                brier_score REAL NOT NULL,
                horizon_weeks INTEGER NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def upsert_passages(passages: List[EvidencePassage], db_path: Optional[Path] = None) -> None:
    conn = get_connection(db_path)
    try:
        cur = conn.cursor()
        for p in passages:
            cur.execute(
                """
                INSERT OR REPLACE INTO evidence_passages (
                    passage_id, document_id, company_id, source_type, event_time,
                    text, content_hash, trust_status, trust_score, quarantine_reason, isolated_payload
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    p.passage_id,
                    p.document_id,
                    p.company_id,
                    p.source_type,
                    p.event_time,
                    p.text,
                    p.content_hash,
                    p.trust_status.value,
                    p.trust_score,
                    p.quarantine_reason,
                    p.isolated_payload,
                ),
            )
        conn.commit()
    finally:
        conn.close()


def get_passages_for_company(
    company_id: str, db_path: Optional[Path] = None
) -> List[EvidencePassage]:
    conn = get_connection(db_path)
    try:
        cur = conn.cursor()
        rows = cur.execute(
            "SELECT * FROM evidence_passages WHERE company_id = ? ORDER BY rowid ASC",
            (company_id,),
        ).fetchall()
        return [
            EvidencePassage(
                passage_id=r["passage_id"],
                document_id=r["document_id"],
                company_id=r["company_id"],
                source_type=r["source_type"],
                event_time=r["event_time"],
                text=r["text"],
                content_hash=r["content_hash"],
                trust_status=TrustStatus(r["trust_status"]),
                trust_score=r["trust_score"],
                quarantine_reason=r["quarantine_reason"],
                isolated_payload=r["isolated_payload"],
            )
            for r in rows
        ]
    finally:
        conn.close()


def log_audit_event(
    company_id: str, event_type: str, detail: dict, db_path: Optional[Path] = None
) -> None:
    conn = get_connection(db_path)
    try:
        conn.execute(
            "INSERT INTO audit_log (company_id, event_type, detail) VALUES (?, ?, ?)",
            (company_id, event_type, json.dumps(detail)),
        )
        conn.commit()
    finally:
        conn.close()
