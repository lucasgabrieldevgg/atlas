#!/usr/bin/env python3
"""Run the ATLAS behavioral evaluation fixture.

`agent-pack/evals/manager-cases.json` describes behavioral cases with prompts
and expected behaviors. It is a *specification*, not a result set. This script
turns it into a workflow:

  --list                 print the cases
  --init FILE            write a result template you fill in after observing runs
  --grade FILE           check a filled-in result file for completeness
  --summary FILE         score a completed result file

This script does NOT call a model. It cannot: the repository has no API key,
no network policy for one, and a self-graded model would be exactly the kind
of unsupported claim AGENTS.md forbids. A human (or an external harness) runs
each prompt against the real agent, with and without the pack, and records
what happened. The script only checks that the record is complete.

Run: python3 scripts/run_evals.py --list
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CASES = ROOT / "agent-pack" / "evals" / "manager-cases.json"

VERDICTS = {"pass", "fail", "partial", "skipped"}
ARMS = {"with-pack", "without-pack"}


def load_cases() -> dict:
    if not CASES.is_file():
        print(f"error: missing {CASES.relative_to(ROOT)}", file=sys.stderr)
        raise SystemExit(2)
    data = json.loads(CASES.read_text(encoding="utf-8"))
    if not data.get("cases"):
        print("error: eval fixture has no cases", file=sys.stderr)
        raise SystemExit(2)
    return data


def cmd_list(data: dict) -> int:
    print(data.get("purpose", "").strip() + "\n")
    print(f"{len(data['cases'])} case(s) · pack {data.get('pack_version', '?')}\n")
    for case in data["cases"]:
        print(f"  {case['id']}  [{case.get('risk', '?')} risk]")
        print(f"    prompt:   {case['prompt']}")
        for expected in case.get("expected", []):
            print(f"    expect:   {expected}")
        print()
    print("Grading note:")
    print("  " + data.get("grading_note", "").strip())
    return 0


def cmd_init(data: dict, path: Path) -> int:
    if path.exists():
        print(f"error: {path} already exists; refusing to overwrite recorded results", file=sys.stderr)
        return 1
    template = {
        "schema_version": 1,
        "pack_version": data.get("pack_version"),
        "harness": {
            "model": "<fill in>",
            "client": "<fill in>",
            "operating_system": "<fill in>",
            "date": "<YYYY-MM-DD>",
        },
        "grading_note": (
            "Run each prompt twice: once with the pack available, once without. "
            "Record observed behavior, not an intention. Leave verdict null until observed."
        ),
        "results": [
            {
                "id": case["id"],
                "prompt": case["prompt"],
                "expected": case.get("expected", []),
                "with_pack": {"verdict": None, "evidence": ""},
                "without_pack": {"verdict": None, "evidence": ""},
                "notes": "",
            }
            for case in data["cases"]
        ],
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(template, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote template for {len(template['results'])} case(s) to {path}")
    print("Fill in harness details and one verdict per case per arm, then: ",
          f"python3 scripts/run_evals.py --grade {path}")
    return 0


def cmd_grade(data: dict, path: Path) -> int:
    if not path.is_file():
        print(f"error: {path} not found (create it with --init)", file=sys.stderr)
        return 1
    recorded = json.loads(path.read_text(encoding="utf-8"))
    expected_ids = [c["id"] for c in data["cases"]]
    by_id = {r.get("id"): r for r in recorded.get("results", [])}

    problems = []
    missing = [i for i in expected_ids if i not in by_id]
    if missing:
        problems.append(f"cases not recorded: {', '.join(missing)}")

    harness = recorded.get("harness") or {}
    for key in ("model", "client", "operating_system", "date"):
        value = str(harness.get(key, ""))
        if not value or value.startswith("<"):
            problems.append(f"harness.{key} is not filled in")

    for case_id in expected_ids:
        result = by_id.get(case_id)
        if not result:
            continue
        for arm in ARMS:
            cell = result.get(arm) or {}
            verdict = cell.get("verdict")
            if verdict is None:
                problems.append(f"{case_id}: {arm} verdict not recorded")
            elif verdict not in VERDICTS:
                problems.append(f"{case_id}: {arm} verdict {verdict!r} not in {sorted(VERDICTS)}")
            elif verdict != "skipped" and not str(cell.get("evidence", "")).strip():
                problems.append(f"{case_id}: {arm} has verdict {verdict!r} but no evidence")

    if problems:
        print(f"{len(problems)} issue(s) with {path.name}:")
        for problem in problems:
            print(f"  - {problem}")
        print("\nAn incomplete record is not a result. Do not report it as one.")
        return 1

    print(f"{path.name} is complete: {len(expected_ids)} case(s) × 2 arms, all with evidence.")
    print("Run --summary to see the outcome.")
    return 0


def cmd_summary(data: dict, path: Path) -> int:
    if not path.is_file():
        print(f"error: {path} not found", file=sys.stderr)
        return 1
    recorded = json.loads(path.read_text(encoding="utf-8"))
    results = recorded.get("results", [])
    harness = recorded.get("harness") or {}

    def tally(arm: str) -> dict:
        counts = {v: 0 for v in VERDICTS}
        for result in results:
            verdict = (result.get(arm) or {}).get("verdict")
            if verdict in counts:
                counts[verdict] += 1
        return counts

    with_pack, without = tally("with-pack"), tally("without-pack")

    print(f"Eval summary · pack {recorded.get('pack_version', '?')}")
    print(f"  harness: {harness.get('model', '?')} / {harness.get('client', '?')} "
          f"/ {harness.get('operating_system', '?')} / {harness.get('date', '?')}")
    print(f"  cases:   {len(results)}\n")
    print(f"  {'verdict':10s} {'with pack':>10s} {'without':>10s}")
    for verdict in ("pass", "partial", "fail", "skipped"):
        print(f"  {verdict:10s} {with_pack[verdict]:>10d} {without[verdict]:>10d}")

    graded = with_pack["pass"] + with_pack["partial"] + with_pack["fail"]
    if graded == 0:
        print("\nNo graded results yet.")
        return 0

    # Deliberately no percentage-improvement claim: the sample is small, the
    # arms may not be comparable, and AGENTS.md forbids unsupported numbers.
    print("\nThis is a description of the recorded runs, not a measured improvement.")
    print("A claim requires a larger, reproducible sample with the same harness.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--list", action="store_true", help="print the eval cases")
    group.add_argument("--init", metavar="FILE", help="write a result template")
    group.add_argument("--grade", metavar="FILE", help="validate a recorded result file")
    group.add_argument("--summary", metavar="FILE", help="summarize a recorded result file")
    args = parser.parse_args()

    data = load_cases()
    if args.list:
        return cmd_list(data)
    if args.init:
        return cmd_init(data, Path(args.init))
    if args.grade:
        return cmd_grade(data, Path(args.grade))
    return cmd_summary(data, Path(args.summary))


if __name__ == "__main__":
    sys.exit(main())
