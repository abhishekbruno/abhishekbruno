from datetime import date, timedelta
from pathlib import Path
import json
import sys
import unittest
from xml.etree import ElementTree

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from fetch_github import Calendar, contribution_stats


class PublicDataTests(unittest.TestCase):
    def test_streak_and_failure_on_missing_data(self):
        end=date(2026,12,14)
        days={end-timedelta(days=i):0 for i in range(365)}
        days[end-timedelta(days=1)]=1
        days[end-timedelta(days=2)]=2
        stats=contribution_stats(days,end)
        self.assertEqual((stats["total"],stats["longest_streak"],stats["current_streak"]),(3,2,2))
        del days[end]
        with self.assertRaisesRegex(ValueError,"Incomplete"):
            contribution_stats(days,end)

    def test_count_requires_a_public_numeric_tooltip(self):
        parser=Calendar()
        parser.feed('<td data-date="2026-12-13" id="a"></td><tool-tip for="a">2 contributions on December 13th.</tool-tip>')
        self.assertEqual(parser.days(),{date(2026,12,13):2})

    def test_snapshot_identity_and_public_paths(self):
        profile=json.loads((ROOT/"data/profile.json").read_text(encoding="utf8"))
        repos=json.loads((ROOT/"data/repositories.json").read_text(encoding="utf8"))
        self.assertEqual(len(repos),profile["repositories"])
        for repo in repos:
            self.assertEqual(repo["url"],f'https://github.com/{profile["login"]}/{repo["name"]}')
            self.assertTrue({"private","email","token"}.isdisjoint(repo))
        for file in (ROOT/"assets/generated").glob("*.svg"):
            root=ElementTree.parse(file).getroot()
            for element in root.iter():
                self.assertNotIn(element.tag.rsplit("}",1)[-1],{"script","foreignObject"})
                self.assertFalse(any("href" in attr or attr.startswith("on") for attr in element.attrib))
