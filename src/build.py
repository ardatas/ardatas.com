import os
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from macbook_files import publish_home
from me import PROFILE_LINKS, publish_profile
from shutil import copytree, rmtree
from urllib.parse import urljoin, urlsplit

import mistune
import frontmatter
from bs4 import BeautifulSoup, element
from jinja2 import Environment, FileSystemLoader, select_autoescape

first_name = "Arda"
last_name = "Tas"
name = f"{first_name} {last_name}"
domain = "ardatas.com"
url = f"https://{domain}"  # for opengraph


def bs(content):
    return BeautifulSoup(content, "html.parser")


parser = argparse.ArgumentParser(description="Build the website")
parser.add_argument("--output", help="Output directory", default="dist")
parser.add_argument(
    "--no-clean", help="Don't clean the output directory", action="store_true"
)

args = parser.parse_args()

script_path = os.path.dirname(os.path.realpath(__file__))

env = Environment(
    loader=FileSystemLoader(f"{script_path}/templates"),
    autoescape=select_autoescape(["html"]),
)


def asset_version(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:12]


# Change the stylesheet URL whenever its contents change after deployment.
env.globals["css_version"] = asset_version(Path(args.output) / "index.css")

# Public scripts and globe styles also need fresh URLs when their contents change.
public_path = os.path.join(script_path, "..", "public")
env.globals["asset_versions"] = {}
for asset in ("assets/hugeicons.svg", "favicon.svg", "favicon.ico", "favicon.png", "apple-touch-icon.png",
              "site-path.css", "travel/globe.js", "travel/globe.css",
              "julia/explorer.js", "julia/explorer.css", "julia/manifest.json", "resume-builder/globe.js", "footer-plane.js"):
    env.globals["asset_versions"][asset] = asset_version(Path(public_path) / asset)

if not args.no_clean:
    # delete everything inside the output directory
    for root, dirs, files in os.walk(args.output):
        for file in files:
            if file == "index.css":
                continue
            os.remove(os.path.join(root, file))

        for dir in dirs:
            rmtree(os.path.join(root, dir))


def bundle_entry(name, *, defines=(), extension="tsx"):
    path = os.path.abspath(os.path.join(args.output, name + ".js"))
    subprocess.run(
        ["pnpm", "exec", "esbuild", f"src/{name}.{extension}", "--bundle", "--minify",
         '--define:process.env.NODE_ENV="production"', *defines, "--outfile=" + path],
        cwd=os.path.dirname(script_path), check=True,
    )
    return Path(path), asset_version(path)


_, env.globals["site_path_version"] = bundle_entry("site-path")


def write_output(content, *path):
    destination = Path(args.output).joinpath(*path)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(content)


make_html: mistune.Markdown = mistune.create_markdown(
    escape=False,
    plugins=["strikethrough", "footnotes", "table", "speedup", "math"],
)


def open_web_links_in_new_tabs(content):
    for link in content.select("a[href]:not([download])"):
        href = link["href"].strip()
        if href and not href.startswith("#") and urlsplit(href).scheme in {"", "http", "https"}:
            link["target"] = "_blank"
            link["rel"] = ["noopener", "noreferrer"]


def get_post(folder, file):
    obj = frontmatter.load(f"posts/{folder}/{file}")
    # The same Markdown also appears in the map's embedded project reader.
    article = bs(make_html(obj.content))
    open_web_links_in_new_tabs(article)
    obj.content = article.decode_contents()
    obj["slug"] = file.replace(".md", "")
    obj["href"] = obj.get("href", obj.get("website", f"/{folder}/{obj['slug']}.html"))

    if "order" not in obj:
        obj["order"] = 0

    return obj


def og_tags(data: dict):
    tags = []
    for key, value in data.items():
        tags.append(f'<meta property="og:{key}" content="{value}">')

    if "description" in data:
        tags.append(f'<meta name="description" content="{data["description"]}">')

    return tags


def twitter_tags(data: dict):
    lut = {
        "card": "name",
        "domain": "property",
        "url": "property",
        "title": "name",
        "description": "name",
        "image": "name",
    }

    data = {"domain": domain, "card": "summary_large_image", **data}

    tags = []
    for key, value in data.items():
        tags.append(f'<meta {lut[key]}="twitter:{key}" content="{value}">')

    return tags


def post_seotags(folder, post):
    items_common = {
        "url": urljoin(url, f"/{folder}/{post['slug']}"),
    }

    if "title" in post:
        items_common["title"] = f"{name} | {post['title']}"

    if "summary" in post:
        items_common["description"] = post["summary"]

    if "coverImage" in post:
        items_common["image"] = urljoin(url, post["coverImage"])

    return og_tags({**items_common, "type": "website"}) + twitter_tags(items_common)


def render_post(folder, post):
    template = env.get_template(f"posts/{folder}/page.html")
    rendered = template.render(post=post, title=f"{name} | {post['title']}", name=name)

    soup = bs(rendered)
    og = post_seotags(folder, post)

    for item in og:
        soup.head.append(bs(item))

    return soup.encode_contents().decode("utf-8")


def render_post_list(folder, posts):
    template = env.get_template(f"posts/{folder}/list.html")
    listed_posts = [post for post in posts if post.get("listed", True)]
    return template.render(posts=listed_posts)


post_folders = [f for f in os.listdir("posts") if os.path.isdir(f"posts/{f}")]
lists = {}
world_projects = []

for post_folder in post_folders:
    post_files = os.listdir(f"posts/{post_folder}")
    posts = [get_post(post_folder, f) for f in post_files]
    posts = [post for post in posts if post.get("published", True)]
    posts = sorted(posts, key=lambda x: x["order"])

    for post in posts:
        write_output(
            render_post(post_folder, post), post_folder, f"{post['slug']}.html"
        )

    lists[post_folder] = render_post_list(post_folder, posts)
    if post_folder == "projects":
        world_projects = [post for post in posts if post.get("listed", True)]


def img_tag_rule(img_tag: element.Tag):
    if not img_tag.has_attr("decoding"):
        img_tag["decoding"] = "async"
    if not img_tag.has_attr("loading"):
        img_tag["loading"] = "lazy"


seo_common = {
    "url": url,
    "title": name,
    "description": "Arda Tas, a TUM computer science student working on research software, performance engineering, and AI workflow automation.",
    "image": urljoin(url, "/assets/portfolio-systems.svg"),
}

og = og_tags(
    {
        **seo_common,
        "type": "website",
    }
)

twitter = twitter_tags({**seo_common, "card": "summary"})
seotags = og + twitter

index = env.get_template("index.html")
def render_component(entry):
    return subprocess.check_output(
        ["node", "--import", "tsx", f"src/render-{entry}.tsx"],
        cwd=os.path.dirname(script_path), text=True,
    )


# next/image reads optional configuration from process.env in this browser bundle.
loading_bundle, loading_state_version = bundle_entry("loading-state", defines=("--define:process.env={}",))
homepage_style_version = asset_version(loading_bundle.with_suffix(".css"))
# Index the links visitors actually see, including secondary demos and write-ups.
macbook_files = publish_home(Path(script_path).parent / "macbook-home", Path(args.output))
used_paths = {entry["path"] for entry in macbook_files}
for project in bs(lists["projects"]).select(".project-entry"):
    title = project.select_one(".project-name").get_text(strip=True)
    alias = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    links = dict.fromkeys(a["href"] for a in project.select(".project-description a[href]"))
    targets = [urljoin(url, link) for link in links]
    targets = [target for target in targets if urlsplit(target).scheme in {"http", "https"}]
    targets.sort(key=lambda target: urlsplit(target).hostname != "github.com")
    for position, target in enumerate(targets):
        host = urlsplit(target).hostname
        suffix = host.split(".")[0] if host != domain else urlsplit(target).path.strip("/").split("/")[0]
        base = "/Projects/" + (alias if position == 0 else f"{alias}-{suffix}")
        path = base
        number = 2
        while path in used_paths:
            path = f"{base}-{number}"
            number += 1
        used_paths.add(path)
        macbook_files.append({"kind": "link", "path": path, "url": target})

rendered = index.render(
    contact_url=next((link["url"] for link in PROFILE_LINKS
                      if link["id"] == "contact" and link["url"].startswith("mailto:")), None),
    homepage_style_version=homepage_style_version,
    loading_state_html=render_component("loading-state"),
    loading_state_version=loading_state_version,
    portrait_html=render_component("portrait"),
    macbook_html=render_component("macbook"),
    macbook_files=macbook_files,
    lists=lists, name=name, title=name,
)
soup = bs(rendered)
open_web_links_in_new_tabs(soup.main)
for item in seotags:
    soup.head.append(bs(item))

for img_tag in soup.find_all("img"):
    img_tag_rule(img_tag)

write_output(soup.encode_contents().decode("utf-8"), "portfolio", "index.html")


def world_assets(output):
    root = Path(script_path).parent
    world_dir = output / "world"
    copytree(Path(public_path) / "world", world_dir, dirs_exist_ok=True)
    # Keep the 660 px stills for the full map dialog and the non-WebGL renderer.
    stops = subprocess.check_output([
        "node", "--import", "tsx", "--print",
        "require('./src/world/stops.js').stops.map(stop => stop.id).join(' ')",
    ], cwd=root, text=True).split()
    thumbnails = world_dir / "minimap"
    thumbnails.mkdir(exist_ok=True)
    for stop in stops:
        filename = stop + ".webp"
        subprocess.run(["cwebp", "-quiet", "-resize", "165", "125", "-q", "82",
                        world_dir / filename, "-o", thumbnails / filename], check=True)

    # Only preload the large dynamic import on devices that can use WebGL.
    with TemporaryDirectory() as temp:
        manifest = Path(temp) / "world.json"
        subprocess.run([
            "pnpm", "exec", "esbuild", "src/world.js", "--bundle", "--minify", "--splitting",
            "--format=esm", "--external:*.woff2", "--supported:template-literal=false",
            "--chunk-names=world/chunks/[name]-[hash]", f"--outdir={output}", f"--metafile={manifest}",
        ], cwd=root, check=True)
        bundles = json.loads(manifest.read_text())["outputs"]
    entry = next(info for info in bundles.values() if info.get("entryPoint") == "src/world.js")
    imports = {item["kind"]: "/" + (root / item["path"]).resolve().relative_to(output).as_posix()
               for item in entry["imports"]}
    return {
        "script": asset_version(output / "world.js"),
        "style": asset_version(output / "world.css"),
        "shared": imports["import-statement"],
        "renderer": imports["dynamic-import"],
    }


world_page = env.get_template("world.html").render(
    projects=world_projects, seotags=seotags, **world_assets(Path(args.output).resolve()),
)
write_output("\n".join(line.rstrip() for line in world_page.splitlines()) + "\n", "index.html")

not_found = env.get_template("404.html").render(title=f"404 · Page not found | {name}")
write_output("\n".join(line.rstrip() for line in not_found.strip().splitlines()) + "\n", "404.html")

julia_page = env.get_template("julia.html").render(
    name=name, title=f"{name} | Julia set explorer", julia_page=True)
write_output("\n".join(line.rstrip() for line in julia_page.splitlines()) + "\n",
             "julia", "index.html")

# Separate the paper simulation from the lock screen and the portfolio bundles.
links_dir = Path(args.output).resolve() / "links"
links_dir.mkdir(exist_ok=True)
subprocess.run([
    "pnpm", "exec", "esbuild", "src/links.tsx", "--bundle", "--minify", "--splitting",
    "--format=esm", '--define:process.env.NODE_ENV="production"', "--entry-names=[name]",
    "--supported:template-literal=false", "--chunk-names=chunks/[name]-[hash]", f"--outdir={links_dir}",
], check=True)
links_assets = {
    "links_js": "links.js?v=" + asset_version(links_dir / "links.js"),
    "links_css": "links.css?v=" + asset_version(links_dir / "links.css"),
}
# Apache and the PHP preview serve index.php. Keep the static preview shell for non-PHP servers.
for filename, server_render in [("board-view.php", True), ("index.html", False)]:
    page = env.get_template("links.html").render(
        title="Links | Arda Tas", links_page=True, server_render=server_render, **links_assets)
    if server_render:
        page = "<?php if (!isset($board)) { http_response_code(404); exit; } ?>\n" + page
    write_output("\n".join(line.rstrip() for line in page.splitlines()) + "\n", "links", filename)
for filename in ("api.php", "board.php", "index.php", ".htaccess", "tag-options.json"):
    write_output((Path(script_path).parent / "server/links" / filename).read_text(), "links", filename)

publish_profile(Path(args.output), env, asset_version)
