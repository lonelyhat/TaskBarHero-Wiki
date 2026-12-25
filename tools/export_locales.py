
"""Export the subset of TBH client localizations referenced by the static atlas.

Run with the Python version supported by UnityPy. Install UnityPy separately and
pass the installed Steam game's directory. The game files are read-only inputs.
"""
import argparse
import csv
import io
import json
import re
import struct
from pathlib import Path

LANGUAGES = {"zh-Hans": "*simplified*", "ja": "*japanese*", "ko": "*korean*", "en": "*unitedstates*"}
TABLES = ("Item", "Stage", "Skill", "UniqueMod", "CommonStatMod", "PartyMod",
          "Resonance", "Relic", "SkillFeature", "SkillEffect", "SkillCondition", "Buff", "BuffGroup")
BOX_CATEGORIES = {
    "Normal Monster Box": "normal",
    "Stage Boss Box": "stage",
    "Act Boss Box": "act",
    "Contaminated Normal Box": "plagueNormal",
    "Contaminated Stage Box": "plagueStage",
    "Contaminated ActBoss Box": "plagueAct",
    "Crack Treasure Box": "rift",
    "Crack Shiny Treasure Box": "shining",
    "Material Dungeon Box": "material",
    "Gold Dungeon Box": "gold",
    "First Clear Box": "first",
}
# These prefixes are components composed from the client's localized category terms.
# The English NameKey is retained separately as the original full label.
NORMAL_NOUN = {"zh-Hans":"普通宝箱","ja":"一般の箱","ko":"일반 상자","en":"Normal Monster Box"}
RIFT_NOUN = {"zh-Hans":"裂隙宝箱","ja":"裂け目の宝箱","ko":"균열 보물 상자","en":"Crack Treasure Box"}
CHEST_NOUN = {"zh-Hans":"宝箱","ja":"宝箱","ko":"상자","en":"Chest"}
BOSS_SUFFIX = {"zh-Hans":"掉落率","ja":"ドロップ率","ko":" 드랍 확률","en":" Drop Chance"}
BOX_PREFIX_RE = re.compile(r"^(" + "|".join(map(re.escape, BOX_CATEGORIES)) + r")(.*)$")
TERMS = {
    "公会":"UI_Common_Guild","装备":"ItemType_GEAR","材料":"ItemType_MATERIAL",
    "主武器":"ItemParts_MAIN_WEAPON","副武器":"ItemParts_SUB_WEAPON",
    "头盔":"GearType_HELMET","盔甲":"GearType_ARMOR","手套":"GearType_GLOVES","鞋子":"GearType_BOOTS",
    "护符":"GearType_AMULET","戒指":"GearType_RING","耳环":"GearType_EARING","护腕":"GearType_BRACER",
    "弓":"GearType_BOW","剑":"GearType_SWORD","斧":"GearType_AXE","法杖":"GearType_STAFF",
    "权杖":"GearType_SCEPTER","弩":"GearType_CROSSBOW","盾牌":"GearType_SHIELD","箭矢":"GearType_ARROW",
    "弩矢":"GearType_BOLT","手斧":"GearType_HATCHET","法球":"GearType_ORB","法典":"GearType_TOME",
    "装饰":"DECORATION","雕刻":"ENGRAVING","铭文":"INSCRIPTION",
    "公会灵魂石":"Tooltip_Cube_GuildSoulstoneCrafting","基础属性":"ItemTooltip_BaseStat",
    "固有属性":"ItemTooltip_InherentSlot","资源圣所":"Dungeon_Name_Material","黄金熔炉":"Dungeon_Name_Gold",
    "瘟疫之地":"Plaguelands","圣物":"Relic_Name","圣物匣":"GearType_RELIQUARY",
    "被污染的圣物匣":"SubRecipeName_OfferingReliquary","全部稀有度":"Grade_ALL",
}


def load_client(game):
    data = game / "TaskBarHero_Data"
    return read_locales(data), read_tables(data, TABLES)


def read_locales(data):
    import UnityPy
    location = data / "StreamingAssets/aa/StandaloneWindows64"
    keys = {}
    for obj in UnityPy.load(str(location / "localization-assets-shared_assets_all.bundle")).objects:
        if obj.type.name == "MonoBehaviour":
            tree = obj.read_typetree()
            keys[tree["m_TableCollectionName"]] = {entry["m_Id"]:entry["m_Key"] for entry in tree["m_Entries"]}
    locales = {}
    for tag, pattern in LANGUAGES.items():
        strings = {}
        for obj in UnityPy.load(str(next(location.glob(pattern + ".bundle")))).objects:
            if obj.type.name != "MonoBehaviour":
                continue
            tree = obj.read_typetree()
            table = keys[tree["m_Name"].split("_")[0]]
            strings.update({table[e["m_Id"]]:e["m_Localized"] for e in tree["m_TableData"] if e["m_Id"] in table})
        locales[tag] = strings
    return locales


def read_tables(data, table_names):
    assets = (data / "sharedassets0.assets").read_bytes()
    tables = {}
    for name in table_names:
        encoded = (name + "InfoData").encode("ascii")
        marker = struct.pack("<I", len(encoded)) + encoded + b"\x00" * (-len(encoded) % 4)
        matches = []
        for match in re.finditer(re.escape(marker), assets):
            size = struct.unpack_from("<I", assets, match.end())[0]
            offset = match.end() + 4
            if 10 <= size <= len(assets) - offset and assets[offset:offset+3] == b"\xef\xbb\xbf":
                matches.append(csv.DictReader(io.StringIO(assets[offset:offset+size].decode("utf-8-sig"), newline="")))
        if len(matches) != 1:
            raise ValueError(f"Expected exactly one plaintext client table for {name}.")
        tables[name] = list(matches[0])
    return tables


def keyed(tables, name, field):
    return {r[field]:r for r in tables[name]}


def text(value):
    return value.replace("\\n", "\n").replace("<br>", "\n").strip()


def stat_label(locale, stat, mode):
    template = locale.get(f"Stat_{stat}_{mode}") or locale.get(f"Stat_{stat}_{mode}_MinMax")
    if stat == "Multistrike" or not locale.get("StatName_" + stat):
        if template:
            stripped = re.sub(r"\s*[+＋−-]?\s*\{\d+\}(?:\s*[~〜–]\s*\{\d+\})?\s*[%％]?\s*", " ", template)
            label = stripped.strip(" +＋−-:：\t")
            if label:
                return label
    value = locale.get("StatName_" + stat)
    if not value:
        raise ValueError(f"Missing official stat label: {stat}, {mode}")
    return value


def box_label(lang, locale, box, stages):
    original = box["en"]
    match = BOX_PREFIX_RE.match(original)
    if not match:
        return original
    prefix, tail = match.groups()
    first = prefix == "First Clear Box"
    if lang == "en":
        translated = original
    else:
        stage_boss = locale["AccountStatName_DropChanceStageBossChest"].removesuffix(BOSS_SUFFIX[lang])
        nouns = {"normal":NORMAL_NOUN[lang], "stage":stage_boss, "act":locale["Act_Boss_Box"],
                 "plagueNormal":locale["Plaguelands"]+" · "+NORMAL_NOUN[lang],
                 "plagueStage":locale["Plaguelands"]+" · "+locale["ItemType_STAGEBOX"],
                 "plagueAct":locale["Plaguelands"]+" · "+locale["Act_Boss_Box"],
                 "rift":RIFT_NOUN[lang], "shining":locale["Dungeon_Name_Crack"]+" "+CHEST_NOUN[lang],
                 "material":locale["Dungeon_Name_Material"]+" "+CHEST_NOUN[lang],
                 "gold":locale["Dungeon_Name_Gold"]+" "+CHEST_NOUN[lang],
                 "first":locale["UI_Portal_FirstClearReward"]}
        translated = nouns[BOX_CATEGORIES[prefix]]
        replacements = {"Normal":locale["Difficulty_NORMAL"], "Nightmare":locale["Difficulty_NIGHTMARE"],
                        "Hell":locale["Difficulty_HELL"], "Torment":locale["Difficulty_TORMENT"],
                        "Plague":locale["Plaguelands"], "Gold":locale["CurrencyName_100001"],
                        "Material":locale["ItemType_MATERIAL"]}
        tail = re.sub(r"\b(Normal|Nightmare|Hell|Torment|Plague|Gold|Material)\b", lambda m:replacements[m[0]], tail)
        translated += (" · " + tail.strip(" -").replace("~","–")) if tail.strip(" -") else ""
    if first and len(box["sources"]) == 1:
        raw_stage = stages[box["sources"][0][0]]
        stage = raw_stage["StageNo"]
        if stage:
            translated += " · " + (stage if "Plague" in original else raw_stage["Act"] + "-" + stage)
    return translated


def localized(lang, locales, tables, catalog):
    locale = locales[lang]
    reference = locales["zh-Hans"]
    items = keyed(tables, "Item", "ItemKey")
    stages = keyed(tables, "Stage", "StageKey")
    unique_rows = keyed(tables, "UniqueMod", "UniqueModKey")
    skills = tables["Skill"]
    skill_names = {r["SkillKey"]:locale[r["SkillNameKey"]] for r in skills if r["SkillNameKey"] in locale}
    skill_keys = {r["SkillKey"]:r["SkillNameKey"] for r in skills if r["SkillNameKey"] in locale}
    english_skills = {locales["en"][k]:locale[k] for k in skill_keys.values()}
    common_stats = keyed(tables, "CommonStatMod", "CommonStatModKey")
    features = keyed(tables, "SkillFeature", "SkillFeatureKey")
    skill_effects = keyed(tables, "SkillEffect", "EffectKey")
    conditions = keyed(tables, "SkillCondition", "ConditionKey")
    buff_groups = {r["BuffGroupKey"]:r["BuffKeys"].split() for r in tables["BuffGroup"]}
    buffs = keyed(tables, "Buff", "BuffKey")

    def feature_parameters(row):
        keys = row['SkillFeatureKeys'].split()
        if not keys:
            return ()
        feature = features[keys[0]]
        effects = [skill_effects[key] for key in feature['EffectKeys'].split()]
        code = row['UniqueMod']

        def param(index, effect=0):
            return int(effects[effect][f'Param{index}'])

        def skill(key):
            return skill_names[str(key)]

        def buff_values(group):
            return tuple(int(buffs[key]['Value']) / 10 for key in buff_groups[str(group)])

        def condition_value():
            return int(conditions[feature['ConditionKeys'].split()[0]]['Value'])

        if code in ('QuickLoaderCountUp', 'SkillLevelUp'):
            return skill(param(1)), param(3)
        if code in ('SacredBladeBlockToAttack', 'SacredBladeAlwaysOn', 'WrathOfHeavenAlwaysOn', 'HealDamagesEnemy', 'SkillDurationUp'):
            return skill(param(1)), param(3) / 10
        if code == 'PierceThrustRangeUp':
            return skill(param(1)), param(3) / 100, param(3,1) / 10
        if code == 'RevengeAttackAlwaysMax':
            return (skill(param(1)),)
        if code == 'BlockReduceShieldChargeCooldown':
            return skill(param(1)), param(2) / 1000
        if code in ('BlockToElementalBlock', 'AttackSpeedToAttackDamage', 'CastSpeedToSkillDamage'):
            return (param(3) / 10,)
        if code == 'BlockDamageToNearby':
            return (param(2) / 10,)
        if code == 'SnowstormAutoCastOnSelf':
            return skill(skill_effects[str(param(2))]['Param1']), param(1) / 1000
        if code == 'HealGrantAttackSpeed':
            return skill(40101), param(1) / 1000, *buff_values(param(3))
        if code == 'AxeSpinMoveSpeedUp':
            return skill(60301), *buff_values(param(1))
        if code in ('WeaponAttackUpSpeedDown', 'CritChanceUpCritDamageDown', 'SubWeaponGradeAttackUp',
                    'NoSkillBaseAttackUp', 'BossDamageTakenDown', 'GearAuraStat', 'FastestInPartyAttackUp',
                    'PlagueStageAttackUp', 'GlassCannon'):
            return buff_values(param(1))
        if code == 'LongestCooldownSkillReduce':
            return (param(3) / 10,)
        if code in ('MostBaseAttackCountSkillReduce', 'RangedBaseAttackPierce'):
            return (param(3),)
        if code == 'StackingStatValueUp':
            return param(2), *buff_values(param(3))
        if code == 'SurviveFatalOncePerStage':
            return (param(1,2) / 1000,)
        if code in ('FullHpAttackUp','MaxCritChanceAttackUp'):
            return condition_value() / 10, *buff_values(param(1))
        if code == 'GearAuraDamage':
            return param(1) / 1000, int(skill_effects[str(param(2))]['Param2']) / 10
        if code == 'EveryNthBaseAttackCrit':
            return (int(conditions[feature['ConditionKeys'].split()[0]]['Param1']),)
        if code == 'BaseAttackDoubleHit':
            return *buff_values(param(1)), param(3,1)
        if code == 'StageStartSpeedUp':
            return param(1) / 1000, *buff_values(param(3))
        if code == 'NoCritRandomDamage':
            return param(1,1) / 10, param(2,1) / 10
        return ()

    def effect_description(row, category):
        effect = row[category]
        key = f"{category}_{effect}"
        if key not in locale:
            raise ValueError(f"Missing client effect template: {lang} {key}")
        template = locale[key]
        if effect == "StatValueUp":
            stat = common_stats[row["Param1"]]
            kind, mode = stat["STATTYPE"], stat["MODTYPE"]
            label = stat_label(locale, kind, mode)
            percentage = "%" in reference.get(f"Stat_{kind}_{mode}","") or mode in ("ADDITIVE","MULTIPLICATIVE")
            divisor = 10 if percentage or kind == "HpRegenPerSec" else 100 if kind in ("AttackSpeed","CastSpeed") else 1
            low = float(stat["Value"]) / divisor
            high = float(stat["MaxValue"] or stat["Value"]) / divisor
            value = f"{low:g}" if low == high else f"{low:g}–{high:g}"
            return f"{label} +{value}" + ("%" if percentage else "")
        fallback = feature_parameters(row) if category == "UniqueMod" and not row["Param1"] else ()
        def substitute(match):
            index = int(match[1])
            field = f"Param{index + 1}"
            value = row[field]
            if not value:
                if index < len(fallback):
                    result = fallback[index]
                    return result if isinstance(result, str) else f"{result:g}"
                return "—"
            exchange = row[field+"ExchangeType"]
            if exchange == "DamageAttribute":
                return locale[value]
            if exchange == "Divided" and value in skill_names:
                return skill_names[value]
            divisor = {"Raw_Divide1000":1000, "Raw_Divide100":100}.get(exchange,1)
            percent = re.search(r"\{"+str(index)+r"\}[%％]",reference[key])
            if percent and divisor != 1 and effect != "CooldownReductionToSkillDamage":
                divisor /= 100
            minimum = float(value)/divisor
            maximum = float(row[field+"_Max"] or value)/divisor
            return f"{minimum:g}" if minimum == maximum else f"{minimum:g}–{maximum:g}"
        translated = re.sub(r"\{(\d+)\}",substitute,template)
        if lang != "en":
            for name in sorted(english_skills,key=len,reverse=True):
                translated = re.sub(rf"\b{re.escape(name)}\b", lambda _:english_skills[name], translated, flags=re.I)
        return text(translated)

    effect_labels = {key:effect_description(unique_rows[key],"UniqueMod") for key in catalog["unique"]}
    party = keyed(tables,"PartyMod","PartyModKey")
    resonance = {}
    for row in tables["Resonance"]:
        r = party[row["PartyModKey"]]
        if r["PartyModType"] == "UniqueMod":
            resonance[row["ResonanceKey"]] = effect_labels[r["Param1"]]
        else:
            resonance[row["ResonanceKey"]] = effect_description(r,"PartyMod")
    pairs = {(m["values"][6],m["values"][5]) for m in catalog["pools"]+catalog["mods"]}
    pairs.update((s[3],s[2]) for item in catalog["items"].values() for s in item[8])
    relic_notes = {}
    for r in tables["Relic"]:
        key = "Relic_" + r["AdditionalMod"]
        if key in locale:
            relic_notes[r["ItemKey"]] = text(locale[key])
    item_labels = {
        key:[text(locale[items[key]["NameKey"]]), text(locale.get(items[key]["DescriptionKey"],""))]
        for key in catalog["items"]
    }
    stage_labels = {id:[text(locale[stages[id]["StageNameKey"]]),
                        locale.get("Difficulty_"+stages[id]["STAGEDIFFICULITY"],"")]
                    for id in catalog["stages"]}
    tech = {k:text(v) for k,v in locale.items()
            if k.startswith(("GearType_","ItemParts_","Difficulty_","Grade_","HeroName_","Dungeon_Name_","SkillName_"))
            or k in ("Relic_Name","Plaguelands","Plaguelands_Intensity","CurrencyName_100001","Cube")}
    return {
        "items":item_labels,
        "stages":stage_labels,
        "boxes":{b["id"]:box_label(lang,locale,b,stages) for b in catalog["boxes"]},
        "terms":{key:text(locale[client_key]) for key,client_key in TERMS.items()},
        "tech":tech,
        "stats":{stat+":"+mode:stat_label(locale,stat,mode) for stat,mode in sorted(pairs)},
        "unique":effect_labels,
        "resonances":resonance,
        "relicNotes":relic_notes,
    }


def export(catalog, locales, tables, output):
    result = {"build":catalog["build"],"languages":{k:localized(k,locales,tables,catalog) for k in LANGUAGES}}
    payload = json.dumps(result,ensure_ascii=False,separators=(",",":"))
    output.write_text("window.TBH_CLIENT_TEXT = "+payload+";\n",encoding="utf-8",newline="\n")
    for lang, record in result["languages"].items():
        print(lang, {key:len(record[key]) for key in ("items","stages","boxes","stats","unique","resonances")})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--game", required=True, type=Path)
    parser.add_argument("--catalog", default=Path("assets/catalog.json"), type=Path)
    parser.add_argument("--output", default=Path("assets/client-text.js"), type=Path)
    args = parser.parse_args()
    catalog = json.loads(args.catalog.read_text(encoding="utf-8"))
    version = (args.game/"Version.txt").read_text(encoding="utf-8").strip()
    manifest = (args.game.parents[1]/"appmanifest_3678970.acf").read_text(encoding="utf-8")
    build = re.search(r'"buildid"\s+"(\d+)"', manifest)[1]
    if (version,build) != (catalog["version"],catalog["build"]):
        raise SystemExit(f"Installed client {version} / {build} differs from the catalog.")
    export(catalog,*load_client(args.game),args.output)
