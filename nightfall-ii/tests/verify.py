"""Public data checks for Nightfall II. Run with python3 tests/verify.py."""

import json
import re
import unittest
from pathlib import Path


SOURCE = Path(__file__).resolve().parents[1] / "src"
BOOKS = 12
ROOMS = 8
ITEMS = 6
REFERENCE = re.compile(r"@(?:([1-8])\.)?([1-6])(?![0-9]|\.[0-9])")


def load(name):
    return json.loads((SOURCE / (name + ".json")).read_text(encoding="utf-8"))


def count_walks(graph, witness=None):
    """Count walks without recording any route. The inlay is destination ROOMS."""
    def visit(room, remaining):
        if witness is not None and len(remaining) == ROOMS - 4 and room != witness:
            return 0
        if not remaining:
            return int(ROOMS in graph[room])
        return sum(visit(dest, remaining - {dest}) for dest in graph[room] & remaining)

    starts = set(range(ROOMS))
    return sum(visit(room, starts - {room}) for room in starts)


class PreviewData(unittest.TestCase):
    def test_verse_endings(self):
        verses = load("verses")
        self.assertIsInstance(verses, list)
        self.assertEqual(len(verses), ROOMS + 1)
        for index, (zh, en, zh_verse, en_verse) in enumerate(verses):
            with self.subTest(verse=index):
                lines = [part.strip() for part in zh_verse.split("／")]
                words = [part.split() for part in en_verse.split("/")]
                self.assertTrue(len(lines) == len(words) == 3 and all(lines) and all(words))
                self.assertTrue("".join(line[-1] for line in lines) == zh)
                self.assertTrue(" ".join(line[-1] for line in words).casefold() == en.casefold())
        for language in (0, 1):
            self.assertEqual(len({row[language].casefold() for row in verses}), len(verses))

    def references(self, text, room):
        self.assertIsInstance(text, str)
        self.assertTrue(text.strip())
        refs = REFERENCE.findall(text)
        self.assertEqual(text.count("@"), len(refs), "invalid item reference")
        for earlier, _ in refs:
            self.assertTrue(not earlier or int(earlier) < room, "expected an earlier room")
        return sorted(refs)

    def compare_lines(self, zh, en, room):
        for lines in (zh, en):
            self.assertIsInstance(lines, list)
        self.assertEqual(len(zh), len(en))
        for left, right in zip(zh, en):
            self.assertTrue(self.references(left, room) == self.references(right, room),
                            "reference mismatch")

    def test_room_text(self):
        east, west, earlier = load("east"), load("west"), load("earlier")
        for section in (east, west, earlier):
            self.assertIsInstance(section, list)
            self.assertEqual(len(section), ROOMS // 2)
        for room, notes in enumerate(earlier, 1):
            with self.subTest(insert=room):
                self.assertTrue(set(notes) == {"zh", "en"})
                self.compare_lines(notes["zh"], notes["en"], room)
        for room, pair in enumerate(east + west, 1):
            with self.subTest(room=room):
                self.assertTrue(set(pair) == {"zh", "en"})
                for block in pair.values():
                    self.assertFalse(self.references(block["title"], room))
                    self.assertTrue(block["rows"])
                    names = block["names"]
                    self.assertIsInstance(names, list)
                    self.assertEqual(len(names), ITEMS)
                    self.assertEqual(len({n.strip().casefold() for n in names}), ITEMS)
                    self.assertTrue(all(n.strip() and "@" not in n for n in names))
                for field in ("story", "goal", "rows", "archive"):
                    with self.subTest(field=field):
                        zh, en = pair["zh"][field], pair["en"][field]
                        if field in ("story", "goal"):
                            zh, en = [zh], [en]
                        self.compare_lines(zh, en, room)

    def label(self, value):
        self.assertIsInstance(value, list)
        self.assertEqual(len(value), 2)
        name, sign = value
        self.assertTrue(type(name) is int and 0 <= name <= ROOMS)
        self.assertTrue(sign in ("✦", "☾", "❖"))
        return name, sign

    def graph(self, rooms, inlay):
        labels = [self.label(r["gem"]) for r in rooms] + [inlay]
        self.assertEqual(len({name for name, _ in labels}), ROOMS + 1)
        destinations = {label: index for index, label in enumerate(labels)}
        graph = []
        for index, room in enumerate(rooms):
            with self.subTest(room=index + 1):
                self.assertTrue(set(room) == {"gem", "map", "marks", "slips", "punch"})
                digits, marks = room["map"], room["marks"]
                self.assertIsInstance(digits, str)
                self.assertTrue(sorted(digits) == list("123456"), "invalid numbering")
                self.assertTrue(re.fullmatch(r"[A-Z]{6}", marks) and len(set(marks)) == ITEMS,
                                "invalid letter set")
                slips = room["slips"]
                self.assertIsInstance(slips, list)
                self.assertEqual(len(slips), 3)
                names, edges = set(), set()
                for slip in slips:
                    self.assertEqual(len(slip), 4)
                    label = self.label(slip[:2])
                    position, side = slip[2:]
                    self.assertTrue(type(position) is int and 1 <= position <= ITEMS)
                    self.assertTrue(type(side) is int and side in (0, 1))
                    names.add(label[0])
                    if label in destinations:
                        edges.add(destinations[label])
                self.assertTrue(len(names) == 3 and labels[index][0] not in names)
                self.assertEqual(len(edges), 2, "expected one mismatched symbol")
                graph.append(frozenset(edges))
        self.assertEqual(len(graph), ROOMS)
        return tuple(graph), destinations

    def test_ledgers(self):
        ledgers = load("ledgers")
        self.assertIsInstance(ledgers, list)
        self.assertEqual(len(ledgers), BOOKS)
        graphs = set()
        for number, book in enumerate(ledgers):
            with self.subTest(book=number):
                self.assertTrue(set(book) == {"rooms", "inlay", "copies"})
                rooms = book["rooms"]
                self.assertIsInstance(rooms, list)
                self.assertEqual(len(rooms), ROOMS)
                graph, destinations = self.graph(rooms, self.label(book["inlay"]))
                self.assertEqual(set(row["punch"] for row in rooms), set(range(1, 7)))
                self.assertEqual(len(book["copies"]), 2)
                self.assertNotEqual(book["copies"][0], book["copies"][1])
                for name in book["copies"]:
                    witness = destinations.get(self.label(name))
                    self.assertTrue(witness in range(ROOMS), "missing witness label")
                    self.assertEqual(count_walks(graph, witness), 1)
                self.assertEqual(count_walks(graph), 2)
                graphs.add(graph)
        self.assertEqual(len(graphs), BOOKS, "repeated graph")
        for field in ("map", "marks", "gem"):
            variants = {tuple(tuple(r[field]) for r in b["rooms"]) for b in ledgers}
            self.assertEqual(len(variants), BOOKS, "repeated " + field + " layout")

    def test_checks(self):
        checks = load("checks")
        self.assertIsInstance(checks, list)
        self.assertEqual(len(checks), BOOKS)
        for number, row in enumerate(checks):
            with self.subTest(book=number):
                self.assertIsInstance(row, list)
                self.assertEqual(len(row), ROOMS + 1)
                self.assertTrue(all(re.fullmatch(r"[0-9a-f]{64}", entry) for entry in row))
        self.assertEqual(len({entry for row in checks for entry in row}), BOOKS * (ROOMS + 1))


if __name__ == "__main__":
    unittest.main()
