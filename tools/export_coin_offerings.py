"""Export the ten anniversary-coin reward pools from the installed client."""

import argparse
import json
import re
from collections import defaultdict
from fractions import Fraction
from functools import cache
from pathlib import Path

from export_locales import read_locales, read_tables

TABLES = ("CubeSubRecipe", "Drop", "ItemGroup", "Item")
DLC_STATES = ((), ("501",), ("601",), ("501", "601"))


def export(game, catalog):
    version = (game / "Version.txt").read_text(encoding="utf-8").strip()
    manifest = (game.parents[1] / "appmanifest_3678970.acf").read_text(encoding="utf-8")
    build = re.search(r'"buildid"\s+"(\d+)"', manifest)[1]
    if (version, build) != (catalog["version"], catalog["build"]):
        raise ValueError(f"Installed client {version} / {build} differs from the catalog.")

    data = game / "TaskBarHero_Data"
    tables = read_tables(data, TABLES)
    locales = read_locales(data)
    recipes = {row["Material"]: row for row in tables["CubeSubRecipe"] if row["RECIPETYPE"] == "OFFERING"}
    items = {row["ItemKey"]: row for row in tables["Item"]}
    groups = defaultdict(list)
    for row in tables["ItemGroup"]:
        groups[row["ItemGroupKey"]].append(row["ItemKey"])
    pools = defaultdict(list)
    for row in tables["Drop"]:
        pools[row["DropKey"]].append(row)

    @cache
    def distribution(pool_id, flags):
        active = [
            row for row in pools[pool_id]
            if int(row["Weight"]) > 0
            and row["HeroKeyCondition"] in ("", "0", *flags)
            and row["DropCondition"] in ("", *flags)
        ]
        total = sum(int(row["Weight"]) for row in active)
        result = defaultdict(Fraction)
        for row in active:
            probability = Fraction(int(row["Weight"]), total)
            key, kind = row["RewardKey"], row["REWARDTYPE"]
            if kind == "ITEM":
                result[key] += probability
            elif kind == "ITEMGROUP":
                members = groups[key]
                for item in members:
                    result[item] += probability / len(members)
            elif kind == "DROP":
                for item, chance in distribution(key, flags).items():
                    result[item] += probability * chance
            else:
                raise ValueError(f"Unsupported reward type {kind} in pool {pool_id}.")
        if sum(result.values()) != 1:
            raise ValueError(f"Pool {pool_id} does not yield one reward for {sorted(flags)}.")
        return result

    offerings = []
    for i in range(1, 11):
        current, original = str(160100 + i), str(160000 + i)
        variants = [(key, recipes[key + "_1"]) for key in (current, original)]
        pool_id = variants[0][1]["DropKey"]
        level = int(variants[0][1]["UnlockCubeLevel"])
        for key, recipe in variants:
            if (recipe["DropKey"], int(recipe["UnlockCubeLevel"]), items[key]["NameKey"]) != (
                pool_id, level, items[current]["NameKey"]
            ):
                raise ValueError(f"Confirm the coin variants for {current} and {original}.")
        outcomes = {}
        for band in catalog["coins"]["bands"]:
            cases = [distribution(pool_id, frozenset((band, *dlc))) for dlc in DLC_STATES]
            reward_ids = sorted(set().union(*cases))
            if not set(reward_ids) <= catalog["items"].keys():
                raise ValueError(f"Some rewards from {current} / {band} are missing from the catalog.")
            outcomes[band] = [
                [key, *(float(case.get(key, 0) * 100) for case in cases)]
                for key in reward_ids
            ]
        offerings.append({
            "id": current,
            "grade": items[current]["GRADE"],
            "names": {lang: strings[items[current]["NameKey"]] for lang, strings in locales.items()},
            "variants": [[key, int(recipe["TriggerGoldCost"])] for key, recipe in variants],
            "level": level,
            "outcomes": outcomes,
        })
    return {"build": build, "offerings": offerings}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--game", required=True, type=Path)
    parser.add_argument("--catalog", default=Path("assets/catalog.json"), type=Path)
    parser.add_argument("--output", default=Path("assets/coin-offerings.js"), type=Path)
    args = parser.parse_args()
    catalog = json.loads(args.catalog.read_text(encoding="utf-8"))
    payload = export(args.game, catalog)
    args.output.write_text(
        "window.TBH_COIN_OFFERINGS = " + json.dumps(payload, separators=(",", ":")) + ";\n",
        encoding="utf-8", newline="\n"
    )
