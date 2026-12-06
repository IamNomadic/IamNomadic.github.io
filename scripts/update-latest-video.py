import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path


FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCtgvw9CAlgCO_zAlVJsnJ7g"
NAMESPACES = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
}


def main():
    with urllib.request.urlopen(FEED_URL, timeout=30) as response:
        feed = ET.parse(response)

    entry = feed.find("atom:entry", NAMESPACES)
    if entry is None:
        raise ValueError("YouTube feed contains no videos")
    video_id = entry.findtext("yt:videoId", namespaces=NAMESPACES)
    title = entry.findtext("atom:title", namespaces=NAMESPACES)
    if not video_id or not re.fullmatch(r"[\w-]{11}", video_id, re.ASCII) or not title or not title.strip():
        raise ValueError("YouTube feed contains an invalid video ID or title")

    output = Path(__file__).resolve().parent.parent / "latest-video.json"
    output.write_text(json.dumps({"id": video_id, "title": title}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
