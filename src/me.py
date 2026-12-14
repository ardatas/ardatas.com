"""Build the standalone social profile and its short links."""
import json
import re
from pathlib import Path
from shutil import copytree

ROOT = Path(__file__).resolve().parents[1]
REDIRECT = "<?php\nrequire dirname(__DIR__) . '/me/redirect.php';\n"


def publish_profile(output, env, version):
    source = ROOT / "src/data/me.json"
    links = json.loads(source.read_text())
    folder = output / "me"
    copytree(ROOT / "public/me", folder, dirs_exist_ok=True)
    copytree(ROOT / "server/me", folder, dirs_exist_ok=True)
    (folder / "links.json").write_bytes(source.read_bytes())
    ids, aliases = set(), set()
    for link in links:
        key = link["id"]
        if not re.fullmatch("[a-z][a-z0-9-]*", key) or key in ids:
            raise ValueError(f"Invalid or duplicate profile ID: {key}")
        ids.add(key)
        if not re.fullmatch(r"(https://|mailto:)[^\s]+", link["url"]):
            raise ValueError(f"Invalid destination for {key}")
        slug = link.get("short")
        if not slug:
            continue
        target = output / slug
        entry = target / "index.php"
        if (
            not re.fullmatch("[a-z][a-z0-9-]*", slug)
            or slug in aliases
            or slug in {"assets", "links", "macbook", "portrait", "travel", "resume-builder"}
            or (target.exists() and not (entry.is_file() and entry.read_text() == REDIRECT))
            or not link["url"].startswith("https://")
        ):
            raise ValueError(f"Invalid or conflicting profile shortcut: {slug}")
        aliases.add(slug)
        target.mkdir(exist_ok=True)
        (target / ".htaccess").write_text("DirectoryIndex disabled\nDirectoryIndex index.php\n")
        entry.write_text(REDIRECT)
        (target / "index.html").write_text(env.get_template("shortcut.html").render(**link))

    page = env.get_template("me.html").render(
        links=links, profile="https://ardatas.com/me",
        css=version(folder / "profile.css"), js=version(folder / "profile.js"),
    )
    (folder / "index.html").write_text("\n".join(line.rstrip() for line in page.splitlines()) + "\n")
