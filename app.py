"""Local internship application tracker. Python 3.10+."""
import argparse
import csv
import sqlite3
import sys
from datetime import date

STATUSES = ("saved", "applied", "interview", "offer", "rejected")


def connect(path):
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.execute("""CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY,
        company TEXT NOT NULL,
        role TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('saved','applied','interview','offer','rejected')),
        added TEXT NOT NULL,
        url TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT ''
    )""")
    return db


def add(db, company, role, status="saved", url="", notes=""):
    company, role = company.strip(), role.strip()
    if not company or not role:
        raise ValueError("Company and role must not be empty")
    if status not in STATUSES:
        raise ValueError("Unknown status")
    with db:
        cursor = db.execute(
            "INSERT INTO applications(company,role,status,added,url,notes) VALUES(?,?,?,?,?,?)",
            (company, role, status, date.today().isoformat(), url, notes),
        )
    return cursor.lastrowid


def listing(db, status=None):
    if status is not None and status not in STATUSES:
        raise ValueError("Unknown status")
    if status:
        return db.execute("SELECT * FROM applications WHERE status=? ORDER BY id", (status,)).fetchall()
    return db.execute("SELECT * FROM applications ORDER BY id").fetchall()


def change_status(db, application_id, status):
    if status not in STATUSES:
        raise ValueError("Unknown status")
    with db:
        cursor = db.execute("UPDATE applications SET status=? WHERE id=?", (status, application_id))
        if not cursor.rowcount:
            raise ValueError("Application not found")


def stats(db):
    return {row["status"]: row["total"] for row in db.execute(
        "SELECT status, COUNT(*) AS total FROM applications GROUP BY status ORDER BY status")}


def export_csv(db, stream):
    writer = csv.writer(stream)
    writer.writerow(("id", "company", "role", "status", "added", "url", "notes"))
    for row in listing(db):
        writer.writerow(tuple(row))


def main(argv=None):
    parser = argparse.ArgumentParser(description="Track internship applications locally")
    parser.add_argument("--db", default="applications.db", help="SQLite database path")
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("add")
    p.add_argument("company")
    p.add_argument("role")
    p.add_argument("--status", choices=STATUSES, default="saved")
    p.add_argument("--url", default="")
    p.add_argument("--notes", default="")
    p = sub.add_parser("list")
    p.add_argument("--status", choices=STATUSES)
    p = sub.add_parser("status")
    p.add_argument("id", type=int)
    p.add_argument("value", choices=STATUSES)
    sub.add_parser("stats")
    p = sub.add_parser("export")
    p.add_argument("file")
    args = parser.parse_args(argv)
    try:
        db = connect(args.db)
        try:
            if args.command == "add":
                print("Added:", add(db, args.company, args.role, args.status, args.url, args.notes))
            elif args.command == "list":
                for row in listing(db, args.status):
                    print(f'{row["id"]} | {row["company"]} | {row["role"]} | {row["status"]}')
            elif args.command == "status":
                change_status(db, args.id, args.value)
                print("Updated")
            elif args.command == "stats":
                for status, count in stats(db).items():
                    print(f"{status}: {count}")
            elif args.command == "export":
                with open(args.file, "x", encoding="utf-8-sig", newline="") as stream:
                    export_csv(db, stream)
                print("Exported:", args.file)
        finally:
            db.close()
    except (ValueError, OSError, sqlite3.Error) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
