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
        print("Generated eight validated README SVG assets.")
        return
    dist=ROOT/"dist"
    dist.mkdir(exist_ok=True)
    for name in ("index.html","amber.css","amber.js"):
        shutil.copyfile(ROOT/"web"/name,dist/name)
    shutil.copytree(ROOT/"data",dist/"data",dirs_exist_ok=True,ignore=shutil.ignore_patterns("*.tmp"))
    print("Verified eight SVG assets and built dist.")


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets-only", action="store_true")
    build(assets_only=parser.parse_args().assets_only)


