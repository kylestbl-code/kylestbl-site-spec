#!/usr/bin/env python3
"""Generates pages/, layout/, media.csv and the split raw/ files from raw/capture.json.

Hand-written files (README.md, design-tokens.json, components-and-interactions.md)
are never touched.
"""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
PAGES = ROOT / "pages"
LAYOUT = ROOT / "layout"


def slug(path):
    return "home" if path == "/" else path.strip("/").replace("/", "-")


def hex_color(value):
    match = re.fullmatch(r"rgba?\(([^)]+)\)", (value or "").strip())
    if not match:
        return value
    parts = [p.strip() for p in match.group(1).replace("/", ",").split(",")]
    r, g, b = (round(float(p)) for p in parts[:3])
    text = f"#{r:02x}{g:02x}{b:02x}"
    if len(parts) > 3 and float(parts[3]) < 1:
        text += f"@{float(parts[3]):g}"
    return text


def font_key(font):
    return (
        font["family"],
        font["size"],
        font["weight"],
        font["lineHeight"],
        font["letterSpacing"],
        hex_color(font["color"]),
        font["transform"],
        font["align"],
    )


def describe_font(key):
    family, size, weight, line, spacing, color, transform, align = key
    text = f"{family.split(',')[0].strip(chr(34))} {size}/{line} weight {weight}"
    if spacing != "normal":
        text += f" tracking {spacing}"
    text += f" {color}"
    if transform != "none":
        text += f" {transform}"
    if align not in ("start", "left"):
        text += f" align-{align}"
    return text


def walk(node):
    yield node
    for child in node.get("children", []):
        yield from walk(child)


def one_line(text, limit=None):
    text = re.sub(r"\s+", " ", text).strip()
    if limit and len(text) > limit:
        return text[: limit - 1] + "…"
    return text


def fmt(n):
    return f"{n:g}"


def build_styles(tree):
    styles = {}
    for node in walk(tree):
        if "font" in node:
            key = font_key(node["font"])
            if key not in styles:
                styles[key] = f"F{len(styles) + 1}"
    return styles


def layout_line(node, styles):
    label = node["tag"]
    if node.get("name"):
        label += f"[{node['name']}]"
    parts = [label, f"{fmt(node['w'])}x{fmt(node['h'])}@{fmt(node['x'])},{fmt(node['y'])}"]
    if node.get("dir"):
        parts.append(node["dir"])
    if node.get("gap"):
        parts.append(f"gap={node['gap']}")
    if node.get("pad"):
        parts.append(f"pad={node['pad']}")
    if node.get("bg"):
        parts.append(f"bg={hex_color(node['bg'])}")
    if node.get("radius"):
        parts.append(f"r={node['radius']}")
    if node.get("op"):
        parts.append(f"op={node['op']}")
    if node.get("appear"):
        parts.append("APPEAR")
    if node.get("lottie"):
        parts.append("LOTTIE")
    if node.get("href"):
        parts.append(f"href={node['href']}")
    if node.get("src"):
        parts.append(f"src={node['src']}")
    if node.get("font"):
        parts.append(styles[font_key(node["font"])])
    if node.get("text"):
        parts.append(json.dumps(one_line(node["text"], 120), ensure_ascii=False))
    return " ".join(parts)


def write_layout(page):
    tree = page["tree"]
    styles = build_styles(tree)
    lines = [f"# {page['path']}  (measured at 1440px, page height {page['pageHeight']}px)", "", "# Text styles"]
    for key, name in styles.items():
        lines.append(f"{name} = {describe_font(key)}")
    lines += ["", "# Tree"]

    def emit(node, depth):
        lines.append("  " * depth + layout_line(node, styles))
        for child in node.get("children", []):
            emit(child, depth + 1)

    emit(tree, 0)
    (LAYOUT / f"{slug(page['path'])}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def internal_links(tree):
    links = []
    for node in walk(tree):
        href = node.get("href")
        if href and (href.startswith("./") or href.startswith("/")):
            links.append(node)
    return links


def collect_text(node):
    """Text of a link, whether it's on the link itself or on a descendant."""
    return " ".join(one_line(n["text"]) for n in walk(node) if n.get("text"))


def unique_media(page):
    seen = set()
    result = []
    for item in page["media"]:
        key = (item["type"], item["url"])
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def md_cell(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def write_page(page):
    head = page["head"]
    metas = {m["name"]: m["content"] for m in head["metas"]}
    canonical = next((l["href"] for l in head["links"] if l["rel"] == "canonical"), "")
    tree = page["tree"]
    styles = build_styles(tree)
    media = unique_media(page)
    out = [f"# {page['path']}", "", f"**URL:** https://www.kylestbl.com{page['path']}", ""]
    if not page["inSitemap"]:
        out += ["**Not in the sitemap.** This page is published but isn't listed there.", ""]

    out += ["## SEO", "", "| Field | Value |", "|---|---|", f"| Title | {md_cell(head['title'])} |"]
    for label, key in (
        ("Description", "description"),
        ("Robots", "robots"),
        ("OG title", "og:title"),
        ("OG description", "og:description"),
        ("OG image", "og:image"),
        ("Twitter card", "twitter:card"),
    ):
        if metas.get(key):
            out.append(f"| {label} | {md_cell(metas[key])} |")
    if canonical:
        out.append(f"| Canonical | {md_cell(canonical)} |")
    out.append("")

    out += ["## Copy", "", "In page order. Style names are defined at the end of this section.", ""]
    used = {}
    for node in walk(tree):
        if node.get("text"):
            key = font_key(node["font"])
            name = styles[key]
            used[name] = key
            out.append(f"- `{node['tag']}` `{name}` {one_line(node['text'])}")
    if not used:
        out.append("No text found.")
    out += ["", "**Styles**", ""]
    for name, key in used.items():
        out.append(f"- `{name}`: {describe_font(key)}")
    out.append("")

    links = internal_links(tree)
    footer_labels = [n for n in walk(tree) if n.get("text") and n["font"]["family"].startswith(("Inter", '"Inter"'))]
    footer_links = [n for n in links if not collect_text(n) and n["y"] > 200]
    if len(footer_labels) == 2 and len(footer_links) == 2:
        out += ["## Prev / next", ""]
        for side, node, label in zip(("Previous", "Next"), footer_links, footer_labels):
            out.append(f"- **{side}:** {one_line(label['text'])} `{node['href']}`")
        out.append("")

    out += ["## Links", "", "Internal links in page order, top to bottom.", "", "| Text | Target |", "|---|---|"]
    seen_links = set()
    for node in links:
        label = collect_text(node) or node.get("name") or ""
        pair = (label, node["href"])
        if pair not in seen_links:
            seen_links.add(pair)
            out.append(f"| {md_cell(label)} | `{node['href']}` |")
    out.append("")

    videos = [m for m in media if m["type"] == "video"]
    out += ["## Videos", ""]
    if videos:
        out += ["| Layer | Size | Source | Poster |", "|---|---|---|---|"]
        for item in videos:
            out.append(
                f"| {md_cell(item['layer'])} | {fmt(item['w'])}x{fmt(item['h'])} | {item['url']} | {item.get('poster', '')} |"
            )
    else:
        out.append("None.")
    out.append("")

    others = [m for m in media if m["type"] != "video"]
    out += ["## Images and other media", ""]
    if others:
        out += ["| Type | Layer | Size | Alt | Source |", "|---|---|---|---|---|"]
        for item in others:
            out.append(
                f"| {item['type']} | {md_cell(item['layer'])} | {fmt(item['w'])}x{fmt(item['h'])} | {md_cell(item.get('alt', ''))} | {item['url']} |"
            )
    else:
        out.append("None.")
    (PAGES / f"{slug(page['path'])}.md").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")


def write_index(site):
    out = [
        "# Pages",
        "",
        f"Generated from `raw/capture.json`, captured {site['capturedAt'][:10]}.",
        "",
        "| Page | Title | In sitemap | Height | Videos | Images | Layout |",
        "|---|---|---|---|---|---|---|",
    ]
    for page in site["pages"]:
        media = unique_media(page)
        name = slug(page["path"])
        videos = sum(1 for m in media if m["type"] == "video")
        out.append(
            f"| [{page['path']}]({name}.md) | {md_cell(page['head']['title'])} | "
            f"{'yes' if page['inSitemap'] else 'no'} | {page['pageHeight']} | {videos} | {len(media) - videos} | "
            f"[layout](../layout/{name}.txt) |"
        )
    if site["skipped"]:
        out += ["", "**Checked but not captured:** " + ", ".join(f"`{s['path']}` (HTTP {s['status']})" for s in site["skipped"])]
    (PAGES / "README.md").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")


def write_media(site):
    count = 0
    with (ROOT / "media.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["page", "type", "layer", "width", "height", "alt", "url", "poster"])
        for page in site["pages"]:
            for item in unique_media(page):
                writer.writerow(
                    [
                        page["path"],
                        item["type"],
                        item["layer"],
                        fmt(item["w"]),
                        fmt(item["h"]),
                        item.get("alt", ""),
                        item["url"],
                        item.get("poster", ""),
                    ]
                )
                count += 1
    return count


def write_raw(site):
    if site.get("searchIndex"):
        (RAW / "search-index.json").write_text(
            json.dumps(site["searchIndex"], ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n"
        )
    (RAW / "font-faces.css").write_text("\n\n".join(site["fontFaces"]) + "\n", encoding="utf-8", newline="\n")
    head = {page["path"]: page["head"] for page in site["pages"]}
    (RAW / "head-tags.json").write_text(
        json.dumps(head, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n"
    )


def main():
    site = json.loads((RAW / "capture.json").read_text(encoding="utf-8"))
    PAGES.mkdir(exist_ok=True)
    LAYOUT.mkdir(exist_ok=True)
    for page in site["pages"]:
        write_page(page)
        write_layout(page)
    write_index(site)
    media_count = write_media(site)
    write_raw(site)
    print(f"{len(site['pages'])} pages, {media_count} media rows, skipped: {site['skipped']}")


if __name__ == "__main__":
    main()
