"""Generate self-contained README graphics and a static Pages artifact."""
import argparse
from html import escape
import json
from pathlib import Path
import shutil
from xml.etree import ElementTree

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"assets/generated"
KEYS=("profile","repositories","contributions","languages")


def row(text,x,y,size=23,color="#fef3c7"):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}">{escape(str(text))}</text>'


def svg(name,title,height,content):
    doc=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 {height}" role="img" aria-labelledby="title">'
         f'<title id="title">{escape(title)}</title><defs><linearGradient id="amber" x2=".85" y2="1">'
         '<stop stop-color="#1c1917"/><stop offset=".43" stop-color="#44403c"/>'
         '<stop offset="1" stop-color="#292524"/></linearGradient></defs>'
         f'<rect x="1" y="1" width="998" height="{height-2}" rx="19" fill="url(#amber)" stroke="#a56524"/>'
         f'<g font-family="system-ui, sans-serif">{content}</g></svg>')
    parsed=ElementTree.fromstring(doc)
    if any(item.tag.endswith(("script","foreignObject")) for item in parsed.iter()):
        raise ValueError("Unexpected SVG element")
    (OUT/f"{name}.svg").write_text(doc,encoding="utf-8")


def comic_activity(activity):
    """Print the verified calendar as an illustrated contribution panel."""
    days = activity["days"]
    palette = ("#cdb38a", "#b97654", "#a54b37", "#ac2921", "#382019")
    cells = []
    for index, day in enumerate(days):
        count = day["count"]
        band = sum(count >= threshold for threshold in (1, 3, 6, 10))
        x, y = 335 + index // 7 * 11.8, 116 + index % 7 * 15
        cells.append(
            f'<rect x="{x:.1f}" y="{y}" width="10" height="12" fill="{palette[band]}">'
            f'<title>{escape(day["date"])}: {count} contributions</title></rect>'
        )
    period = f'{days[0]["date"]} to {days[-1]["date"]}'
    doc = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 260" role="img" aria-labelledby="title desc">'
        '<title id="title">The engineering record</title>'
        f'<desc id="desc">{activity["total"]} public contributions from {period}.</desc>'
        '<defs><pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">'
        '<circle cx="2" cy="2" r="1" fill="#391d16"/></pattern>'
        '<pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse">'
        '<path d="M0 9L9 0 M3 9L9 3" stroke="#381f18" stroke-width="0.9"/></pattern></defs>'
        '<rect width="1000" height="260" fill="#e7c797"/>'
        '<path d="M0 0H335L280 260H0Z" fill="#96291e"/>'
        '<path d="M0 0H335L280 260H0Z" fill="url(#hatch)"/>'
        '<path d="M313 12H988V248H267Z" fill="#f0d6a5" stroke="#221610" stroke-width="5"/>'
        '<path d="M320 19H981V245H277Z" fill="url(#dots)" opacity=".16"/>'
        '<rect x="320" y="94" width="652" height="132" fill="#e9ca9b" stroke="#321b13" stroke-width="2"/>'
        '<g font-family="system-ui, sans-serif">'
        + row("THE ENGINEERING", 24, 48, 25, "#fff0cb")
        + row("RECORD", 24, 79, 36, "#fff0cb")
        + '<path d="M19 97H261L244 188H19Z" fill="#281911" stroke="#f1cf92" stroke-width="3"/>'
        + row(activity["total"], 37, 157, 61, "#f0d6a5")
        + row("PUBLIC CONTRIBUTIONS", 38, 178, 14, "#f0d6a5")
        + row("365 DAYS IN INK", 335, 54, 30, "#2a1911")
        + row(period, 335, 80, 18, "#2a1911")
        + "".join(cells)
        + row("No activity → heavier ink for more contributions", 336, 242, 13, "#2a1911")
        + '</g><rect x="3" y="3" width="994" height="254" fill="none" stroke="#21150e" stroke-width="6"/></svg>'
    )
    ElementTree.fromstring(doc)
    (OUT / "comic-activity.svg").write_text(doc, encoding="utf-8")


def build(*, assets_only=False):
    p, repos, activity, lang = [json.loads((ROOT/"data"/f"{key}.json").read_text(encoding="utf8")) for key in KEYS]
    if len(activity["days"]) != 365 or len(repos)!=p["repositories"]:
        raise ValueError("Incomplete snapshot")
    OUT.mkdir(parents=True,exist_ok=True)
    svg("hero","AMBER · "+p["name"],225,
        '<circle cx="855" cy="115" r="68" fill="#593b20" stroke="#ce8631"/>'
        '<circle cx="855" cy="115" r="93" fill="none" stroke="#8a5c2a"/>'
        + row("@"+p["login"],40,55,20,"#fcd34d")+row(p["name"],40,121,59)+row(p["headline"],43,168,25))
    metrics=[("Stars received",p["stars"]),("365-day contributions",activity["total"]),
             ("Public repositories",p["repositories"]),("Followers",p["followers"])]
    svg("profile-signal","Public GitHub profile statistics",150,"".join(
        row(value,35+i*248,73,39,"#fcd34d")+row(label,35+i*248,116,18)
        for i,(label,value) in enumerate(metrics)))
    from datetime import date
    origin=date.fromisoformat(activity["days"][0]["date"])
    offset=(origin.weekday()+1)%7
    peak=max(1,max(d["count"] for d in activity["days"]))
    palette=("#55473c","#8b4f20","#b66b23","#e69b3a","#fcd34d")
    tiles=[]
    for index, day in enumerate(activity["days"],offset):
        count=day["count"]
        n=min(4, max(1,round((count/peak)**.5*4))) if count else 0
        tiles.append(f'<rect x="{31+index//7*18}" y="{69+index%7*17}" width="13" height="12" rx="2" fill="{palette[n]}">'
                     f'<title>{escape(day["date"])} · {count} contributions</title></rect>')
    svg("contribution-heatmap","365 days of public contributions",222,
        row("Contribution activity",32,43,27)+''.join(tiles)+
        row(f'{activity["days"][0]["date"]}  to  {activity["days"][-1]["date"]}  ·  Public GitHub calendar',32,202,16))
    comic_activity(activity)
    langs=sorted(lang["bytes"].items(),key=lambda x:-x[1])[:5]
    total=sum(lang["bytes"].values()) or 1
    bars=[]
    for i,(name,amount) in enumerate(langs):
        y=52+i*26
        bars.append(row(name,32,y,16)+f'<rect x="180" y="{y-10}" width="{round(700*amount/total)}" height="9" rx="4" fill="#d97706"/>'
                    +row(f"{amount/total:.1%}",908,y,15))
    svg("language-stack","Repository language-byte distribution",190,"".join(bars))
    featured=sorted((r for r in repos if r["featured"]),key=lambda r:r["featured_rank"])
    svg("featured-projects","Featured public repositories",190,"".join(
        row(r["name"],30+(i%2)*488,49+(i//2)*51,19)+row(r["category"],30+(i%2)*488,68+(i//2)*51,14,"#fcd34d")
        for i,r in enumerate(featured[:6])))
    latest=sorted(repos,key=lambda x:x["created"],reverse=True)[:3]
    svg("engineering-timeline","Recent public repository creation",142,"".join(
        row(r["created"][:10],30,36+i*36,17,"#fcd34d")+row(r["name"],176,36+i*36,19)
        for i,r in enumerate(latest)))
    svg("section-divider","AMBER section divider",18,'<path d="M35 9H965" stroke="#d97706" stroke-width="2"/>')
    svg("footer","AMBER footer",59,row("AMBER  /  Public GitHub data",30,37,18,"#fcd34d"))
    if assets_only:
        print("Generated nine validated README SVG assets.")
        return
    dist=ROOT/"dist"
    dist.mkdir(exist_ok=True)
    for name in ("index.html","amber.css","amber.js"):
        shutil.copyfile(ROOT/"web"/name,dist/name)
    shutil.copytree(ROOT/"data",dist/"data",dirs_exist_ok=True,ignore=shutil.ignore_patterns("*.tmp"))
    print("Verified nine SVG assets and built dist.")


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets-only", action="store_true")
    build(assets_only=parser.parse_args().assets_only)


