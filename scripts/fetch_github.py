"""Build public-only AMBER snapshots. No authenticated data is used by default."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
API = "https://api.github.com"
GITHUB = "https://github.com"


def get(url, *, as_json=True):
    request = Request(url, headers={"User-Agent": "AMBER-profile-refresh",
                                   "Accept": "application/vnd.github+json" if as_json else "text/html"})
    token = os.environ.get("AMBER_GITHUB_TOKEN")
    if token and url.startswith(API + "/"):
        request.add_unredirected_header("Authorization", f"Bearer {token}")
    with urlopen(request, timeout=20) as response:
        if response.status != 200:
            raise ValueError("Public request failed")
        payload = response.read(3_000_001)
    if len(payload) > 3_000_000:
        raise ValueError("Public response exceeds size limit")
    return json.loads(payload) if as_json else payload.decode()


class Calendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.counts = {}, {}
        self.active = None

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "td" and "data-date" in values and "id" in values:
            self.ids[values["id"]] = date.fromisoformat(values["data-date"])
        if tag == "tool-tip":
            self.active = values.get("for")

    def handle_endtag(self, tag):
        if tag == "tool-tip":
            self.active = None

    def handle_data(self, data):
        if self.active and (match := re.match(r"\s*(No|[\d,]+) contributions? on ", data)):
            self.counts[self.active] = 0 if match[1] == "No" else int(match[1].replace(",", ""))

    def days(self):
        return {day: self.counts[key] for key, day in self.ids.items() if key in self.counts}


def contribution_stats(day_counts, today):
    start = today - timedelta(days=364)
    dates = [start + timedelta(days=i) for i in range(365)]
    if not all(d in day_counts and type(day_counts[d]) is int and day_counts[d] >= 0 for d in dates):
        raise ValueError("Incomplete public calendar")
    rows = [{"date": d.isoformat(), "count": day_counts[d]} for d in dates]
    longest = current = 0
    monthly, weekly = Counter(), Counter()
    for d in dates:
        n = day_counts[d]
        current = current + 1 if n else 0
        longest = max(current, longest)
        monthly[d.strftime("%Y-%m")] += n
        weekly[(d - timedelta(days=d.weekday())).isoformat()] += n
    trailing = reversed(dates if day_counts[today] else dates[:-1])
    current = 0
    for d in trailing:
        if not day_counts[d]:
            break
        current += 1
    return dict(days=rows, total=sum(day_counts[d] for d in dates), current_streak=current,
                longest_streak=longest, active_days=sum(day_counts[d]>0 for d in dates),
                peak=max(rows, key=lambda row: row["count"]), monthly=dict(monthly), weekly=dict(weekly),
                source="GitHub public contribution calendar",
                date_rule="UTC dates; an active streak may end yesterday while today is open.")


def gather(owner):
    if not re.fullmatch(r"[a-zA-Z0-9-]{1,39}", owner):
        raise ValueError("Invalid configured owner")
    today = datetime.now(timezone.utc).date()
    account = get(f"{API}/users/{owner}")
    if account["login"].lower() != owner.lower():
        raise ValueError("Profile identity mismatch")
    repos = []
    for page in range(1, 20):
        batch = get(f"{API}/users/{owner}/repos?type=owner&per_page=100&page={page}")
        repos.extend(r for r in batch if r["private"] is False and r["owner"]["login"].lower() == owner.lower())
        if len(batch) < 100:
            break
    else:
        raise ValueError("Repository pagination limit reached")
    counts = {}
    for year in sorted({today.year,(today-timedelta(days=364)).year}):
        parser = Calendar()
        parser.feed(get(f"{GITHUB}/users/{owner}/contributions?from={year}-01-01&to={year}-12-31",
                        as_json=False))
        counts.update(parser.days())
    contribution = contribution_stats(counts, today)
    with ThreadPoolExecutor(max_workers=4) as pool:
        lang_results = list(pool.map(lambda r: get(f"{API}/repos/{owner}/{r['name']}/languages"), repos))
    languages = Counter()
    projects = []
    config = json.loads((ROOT/"config/profile.json").read_text())
    for repo, lang in zip(repos, lang_results):
        if not isinstance(lang, dict) or any(type(v) is not int or v < 0 for v in lang.values()):
            raise ValueError("Invalid language-byte response")
        if not repo["fork"] and not repo["archived"]:
            languages.update(lang)
        name = repo["name"]
        projects.append(dict(name=name, description=repo.get("description"), url=f"{GITHUB}/{owner}/{name}",
                             created=repo["created_at"], updated=repo.get("pushed_at"),
                             stars=repo["stargazers_count"], forks=repo["forks_count"], fork=repo["fork"],
                             archived=repo["archived"], license=(repo.get("license") or {}).get("spdx_id"),
                             language=repo.get("language"), category=config["projects"].get(name,"Other"),
                             featured=name in config["projects"], featured_rank=(list(config["projects"]).index(name) if name in config["projects"] else None)))
    return dict(profile=dict(login=owner,name=account.get("name") or owner,url=f"{GITHUB}/{owner}",
                             avatar=account["avatar_url"], headline=config["headline"],focus=config["focus"],
                             repositories=len(projects),followers=account["followers"],following=account["following"],
                             stars=sum(p["stars"] for p in projects),forks=sum(p["forks"] for p in projects),
                             created=account["created_at"], refreshed=datetime.now(timezone.utc).isoformat()),
                repositories=projects, contributions=contribution,
                languages=dict(bytes=dict(languages),scope="Owned public repositories, excluding forks and archived projects"))


def write_snapshot(products):
    root=ROOT/"data"
    if all((root/f"{key}.json").is_file() for key in products):
        previous = {key: json.loads((root/f"{key}.json").read_text(encoding="utf8")) for key in products}
        public_profile = {k: v for k, v in products["profile"].items() if k != "refreshed"}
        old_profile = {k: v for k, v in previous["profile"].items() if k != "refreshed"}
        if public_profile == old_profile and all(previous[k] == products[k] for k in products if k != "profile"):
            print("Public snapshot is unchanged.")
            return
    for key, data in products.items():
        path=root/f"{key}.json"
        temporary=path.with_suffix(".tmp")
        temporary.write_text(json.dumps(data,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
        temporary.replace(path)


if __name__ == "__main__":
    config=json.loads((ROOT/"config/profile.json").read_text())
    snapshot=gather(config["owner"])
    write_snapshot(snapshot)
    print(f"Refreshed {len(snapshot['repositories'])} public repositories and 365 dated cells.")



