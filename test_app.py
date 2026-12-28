import csv
import io
import unittest

import app


class TrackerTests(unittest.TestCase):
    def setUp(self):
        self.db = app.connect(":memory:")
        self.addCleanup(self.db.close)

    def test_add_and_filter(self):
        app.add(self.db, "Acme", "Analyst")
        app.add(self.db, "Beta", "Developer", "applied")
        self.assertEqual(len(app.listing(self.db)), 2)
        self.assertEqual(app.listing(self.db, "applied")[0]["company"], "Beta")

    def test_status_and_statistics(self):
        key = app.add(self.db, "Acme", "Analyst")
        app.change_status(self.db, key, "interview")
        self.assertEqual(app.stats(self.db), {"interview": 1})

    def test_invalid_input(self):
        with self.assertRaises(ValueError):
            app.add(self.db, " ", "Analyst")
        with self.assertRaises(ValueError):
            app.add(self.db, "Acme", "Analyst", "unknown")
        with self.assertRaises(ValueError):
            app.change_status(self.db, 99, "offer")

    def test_sql_parameters(self):
        name = "O'Brien'; DROP TABLE applications; --"
        app.add(self.db, name, "Analyst")
        self.assertEqual(app.listing(self.db)[0]["company"], name)

    def test_csv_export(self):
        app.add(self.db, "Acme, Inc", "Analyst", notes="First\nSecond")
        stream = io.StringIO(newline="")
        app.export_csv(self.db, stream)
        rows = list(csv.DictReader(io.StringIO(stream.getvalue())))
        self.assertEqual(rows[0]["company"], "Acme, Inc")
        self.assertEqual(rows[0]["notes"], "First\nSecond")

    def test_cli(self):
        self.assertEqual(app.main(["--db", ":memory:", "stats"]), 0)


if __name__ == "__main__":
    unittest.main()
