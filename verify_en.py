#!/usr/bin/env python3
"""Exhaustively check the English edition against the game's answer IDs.

Each model transcribes the story's setup, then pairs each displayed clue and
hint with its truth condition. Recheck the model when changing the wording.
Multiple arrangements are OK if they all give the same single answer.
"""

import json
from itertools import permutations, product
from pathlib import Path


def read_bank(filename, variable):
    text = Path(__file__).with_name(filename).read_text(encoding="utf-8")
    _, marker, data = text.partition(f"window.{variable} = ")
    if not marker:
        raise ValueError(f"{filename}: missing {variable}")
    return json.loads(data.strip().rstrip(";"))


def gate(names):
    for line in permutations(names, 3):
        yield [line[0]], {
            "Bean was right behind Pip, with no one in between.":
                ("Pip", "Bean") in zip(line, line[1:]),
            "Mochi was last through the gate.": line[-1] == "Mochi",
            "Poppy had the day off and never came to school or went through the gate.":
                "Poppy" not in line,
        }, {
            "Mochi didn’t go first.": line[0] != "Mochi",
            "Pip went through the gate before Mochi.":
                "Pip" in line and "Mochi" in line and line.index("Pip") < line.index("Mochi"),
        }


def testimony(speakers, claims, rule, liar):
    # An utterance may be false. Compare its truth value to the speaker's role.
    checks = {text: truth == (speaker != liar)
              for speaker, (text, truth) in zip(speakers, claims.items())}
    checks[rule] = liar in speakers and list(claims.values()).count(False) == 1
    return checks


def roof(names):
    for culprit in names:
        claims = {
            "Ginger said, “I didn’t do it.”": culprit != "Ginger",
            "Soot said, “It wasn’t Ginger.”": culprit != "Ginger",
            "Snowball said, “Ginger did it.”": culprit == "Ginger",
        }
        rule = "The culprit lied. The other two cats told the truth."
        checks = testimony(names[:3], claims, rule, culprit)
        checks["Pudding slept indoors all afternoon and never went up on the roof."] = culprit != "Pudding"
        yield [culprit], checks, {
            "Ginger told the truth.": culprit != "Ginger",
            "Soot told the truth.": culprit != "Soot",
        }


def garden(names):
    for order in permutations(names):
        pos = order.index
        yield [order[-1]], {
            "Frank left before Sunny.": pos("Frank") < pos("Sunny"),
            "Sunny and Lucy left one right after the other.": abs(pos("Sunny") - pos("Lucy")) == 1,
            "April left second.": order[1] == "April",
            "Frank wasn’t the last to leave.": order[-1] != "Frank",
            "Lucy left before Sunny.": pos("Lucy") < pos("Sunny"),
        }, {
            "Frank left first.": order[0] == "Frank",
            "Lucy left third.": order[2] == "Lucy",
        }


def tea_shop(names):
    for seats in permutations(names):
        window, door, corner, _ = seats
        for drinks in product(("black", "green", "milk"), repeat=4):
            tea = dict(zip(names, drinks))
            yield [window], {
                "Hedgehog sat in the corner.": corner == "Hedgehog",
                "Bear ordered black tea.": tea["Bear"] == "black",
                "Fox ordered green tea.": tea["Fox"] == "green",
                "Rabbit didn’t sit by the door.": door != "Rabbit",
                "Only one friend ordered milk tea, and that friend sat by the window.":
                    drinks.count("milk") == 1 and tea[window] == "milk",
                "The friends ordered all three kinds of tea between them.": len(set(drinks)) == 3,
            }, {
                "Hedgehog ordered green tea.": tea["Hedgehog"] == "green",
                "Fox didn’t sit by the door.": door != "Fox",
            }


def picnic(names):
    for guests in permutations(names, 3):
        red, blue, gray = guests
        for coffee, tea, juice in permutations(guests):
            yield [gray], {
                "Ben ordered coffee.": coffee == "Ben",
                "The person in the red hat didn’t order black tea.": red != tea,
                "The person in the blue hat didn’t order juice.": blue != juice,
                "Mia didn’t wear the red hat.": red != "Mia",
                "George ordered black tea.": tea == "George",
                "Rain didn’t come to the lakeside picnic that day.": "Rain" not in guests,
            }, {
                "George wore the blue hat.": blue == "George",
                "Ben wore the red hat.": red == "Ben",
            }


def manor(names):
    for order in permutations(names):
        pos = order.index
        claims = {
            "The butler said, “The cook left before I did.”": pos("Cook") < pos("Butler"),
            "The cook said, “The gardener was the last to leave.”": order[-1] == "Gardener",
            "The gardener said, “The driver left after the cook.”": pos("Driver") > pos("Cook"),
            "The driver said, “I was the first to leave.”": order[0] == "Driver",
        }
        rule = "Exactly one person lied, and that person left last."
        yield [order[-1]], testimony(names, claims, rule, order[-1]), {
            "The butler told the truth.": order[-1] != "Butler",
            "The cook left before the butler.": pos("Cook") < pos("Butler"),
        }


def lighthouse(names):
    code = {"top": "red", "kitchen": "yellow", "storeroom": "blue", "bunk": "green"}
    for rooms, colors in product(permutations(code), permutations(code.values())):
        room, lamp = dict(zip(names, rooms)), dict(zip(names, colors))
        matches = [r for r, color in zip(rooms, colors) if code[r] == color]
        yield [names[rooms.index("storeroom")]], {
            "Gus was in the kitchen.": room["Gus"] == "kitchen",
            "Wren carried the red lantern.": lamp["Wren"] == "red",
            "Finn’s lantern wasn’t green.": lamp["Finn"] != "green",
            "Bree wasn’t in the bunk room or at the top of the tower.":
                room["Bree"] not in ("bunk", "top"),
            "Exactly one lantern matched its room, and that match was at the top of the tower.":
                matches == ["top"],
        }, {
            "Finn was in the bunk room.": room["Finn"] == "bunk",
            "Wren was at the top of the tower.": room["Wren"] == "top",
        }


def inn(names):
    def assignments(values):
        for choices in product(values, repeat=4):
            yield dict(zip(names, choices))

    for room, towel, time in product(
        assignments(("Pine", "Bamboo", "Plum")),
        assignments(("white", "blue", "purple")),
        assignments(("dusk", "evening", "late")),
    ):
        purple = [n for n in names if towel[n] == "purple"]
        yield purple, {
            "Ken stayed in Bamboo.": room["Ken"] == "Bamboo",
            "Ken took a white towel.": towel["Ken"] == "white",
            "Bruno stayed in Plum.": room["Bruno"] == "Plum",
            "Bruno went late at night.": time["Bruno"] == "late",
            "Anyone who took a purple towel went at dusk.": all(time[n] == "dusk" for n in purple),
            "Nobody in Pine took a blue towel.":
                all(room[n] != "Pine" or towel[n] != "blue" for n in names),
            "May went in the evening.": time["May"] == "evening",
            "Skye didn’t stay in Plum.": room["Skye"] != "Plum",
            "Nobody in Bamboo went at dusk.":
                all(room[n] != "Bamboo" or time[n] != "dusk" for n in names),
            "Every room had at least one guest. All three towel colors and all three time slots were used.":
                all(len(set(group.values())) == 3 for group in (room, towel, time)),
        }, {
            "Skye stayed in Pine.": room["Skye"] == "Pine",
            "Bruno took a blue towel.": towel["Bruno"] == "blue",
        }


MODELS = [
    (gate, ["Bean", "Pip", "Mochi", "Poppy"], "Which kitten went through the gate first?"),
    (roof, ["Ginger", "Soot", "Snowball", "Pudding"], "Who knocked over the flowerpot?"),
    (garden, ["Frank", "Sunny", "Lucy", "April"], "Who was the last to leave the garden?"),
    (tea_shop, ["Bear", "Rabbit", "Fox", "Hedgehog"], "Who sat by the window?"),
    (picnic, ["Ben", "Mia", "George", "Rain"], "Whose hat landed in the lake?"),
    (manor, ["Butler", "Cook", "Gardener", "Driver"], "Who left the manor last?"),
    (lighthouse, ["Finn", "Bree", "Gus", "Wren"], "Who was in the storeroom?"),
    (inn, ["Ken", "May", "Bruno", "Skye"], "Who took the purple towel?"),
]


def verify(number, zh, en, model, labels, question):
    ids = [o["id"] for o in zh["options"]]
    if zh["bankId"] != number or en["bankId"] != number:
        raise ValueError(f"#{number}: bank order mismatch")
    if en["question"] != question:
        raise ValueError(f"#{number}: question changed, review the answer model")
    if ids != ["opt0", "opt1", "opt2", "opt3"] or en["labels"] != labels:
        raise ValueError(f"#{number}: check option IDs and English labels")

    answers = set()
    counts = [0, 0, 0]
    for total, (choices, clues, hints) in enumerate(model(labels), 1):
        if total == 1:
            for field, tests in (("clues", clues), ("bonusHints", hints)):
                if en[field] != list(tests) or len(zh[field]) != len(tests):
                    raise ValueError(f"#{number}: {field} changed, review the English model")
        if not all(clues.values()):
            continue
        if len(choices) != 1:
            raise ValueError(f"#{number}: an arrangement has {len(choices)} possible answers")
        answers.update(choices)
        counts[0] += 1
        for i, holds in enumerate(hints.values(), 1):
            if not holds:
                break
            counts[i] += 1

    if len(answers) != 1:
        raise ValueError(f"#{number}: expected a unique answer, found {sorted(answers)}")
    answer = answers.pop()
    if ids[labels.index(answer)] != zh["answerId"]:
        raise ValueError(f"#{number}: answer disagrees with puzzles.js")
    if not counts[2]:
        raise ValueError(f"#{number}: contradictory bonus hints")
    print(f"#{number} PASS  {total} tested  {counts[0]} -> {counts[1]} -> {counts[2]} remaining")


def main():
    zh = read_bank("puzzles.js", "MIZIA_PUZZLES")
    en = read_bank("puzzles.en.js", "MIZIA_PUZZLES_EN")
    if not len(zh) == len(en) == len(MODELS):
        raise ValueError("Expected eight puzzles in each language")
    print("Worlds remaining after clues -> bonus 1 -> both bonuses")
    for n, model in enumerate(MODELS, 1):
        verify(n, zh[n - 1], en[n - 1], *model)
    print("8/8 unique answers match puzzles.js. All bonus hints are jointly consistent.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise SystemExit(f"FAIL: {error}") from error
