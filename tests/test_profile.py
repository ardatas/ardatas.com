import http.client
import json
import os
from pathlib import Path
import shutil
import socket
import sqlite3
import subprocess
import tempfile
import time
import unittest

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"


class ProfileTest(unittest.TestCase):
    def test_build(self):
        page = (DIST / "me/index.html").read_text()
        links = json.loads((ROOT / "src/data/me.json").read_text())
        self.assertEqual(links, json.loads((DIST / "me/links.json").read_text()))
        positions = [page.index(f'href="{item["url"]}"') for item in links]
        self.assertEqual(positions, sorted(positions))
        self.assertIn('content="https://ardatas.com/me/preview.jpg"', page)
        self.assertTrue((DIST / "me/preview.jpg").read_bytes().startswith(b"\xff\xd8"))
        self.assertTrue((DIST / "me/qr.png").read_bytes().startswith(b"\x89PNG"))
        self.assertIn("Saved links", (DIST / "links/index.html").read_text())
        for item in links:
            if item["url"].startswith("mailto:"):
                self.assertIn(f'<small>{item["url"].removeprefix("mailto:")}</small>', page)
            if "short" in item:
                fallback = DIST / item["short"] / "index.html"
                self.assertIn("0;url=" + item["url"], fallback.read_text())

    @unittest.skipUnless(shutil.which("php"), "PHP CLI required")
    def test_counts_and_redirects(self):
        private = tempfile.TemporaryDirectory()
        self.addCleanup(private.cleanup)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        server = subprocess.Popen(
            ["php", "-S", f"127.0.0.1:{port}", "-t", str(DIST)],
            env=dict(os.environ, PROFILE_PRIVATE_DIR=private.name),
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        self.addCleanup(server.wait, timeout=5)
        self.addCleanup(server.terminate)
        for _ in range(100):
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=1):
                    break
            except OSError:
                time.sleep(0.05)

        def request(method, path, body=None, **headers):
            client = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            client.request(method, path, body, headers)
            response = client.getresponse()
            response.read()
            client.close()
            return response

        headers = {"Content-Type": "application/x-www-form-urlencoded", "X-Profile-Click": "1"}
        for _ in range(2):
            self.assertEqual(request("POST", "/me/count.php", "id=contact&source=l.instagram.com", **headers).status, 204)
        self.assertEqual(request("POST", "/me/count.php", "id=unknown", **headers).status, 400)
        self.assertEqual(request("GET", "/me/count.php").status, 405)
        self.assertEqual(request("HEAD", "/in").status, 302)
        redirect = request("GET", "/ig?url=https://example.org", Referer="https://t.co/private")
        self.assertEqual(redirect.status, 302)
        self.assertEqual(redirect.getheader("Location"), "https://www.instagram.com/larpyourresume/")
        tiktok = request("GET", "/tt?utm_source=instagram")
        self.assertEqual(tiktok.status, 302)
        self.assertEqual(tiktok.getheader("Location"), "https://www.tiktok.com/@larpyourresume")
        request("GET", "/in/?utm_source=qr")
        db = sqlite3.connect(Path(private.name) / "clicks.sqlite")
        self.addCleanup(db.close)
        self.assertEqual(db.execute("SELECT link, channel, platform, clicks FROM clicks ORDER BY link").fetchall(), [
            ("contact", "profile", "instagram", 2),
            ("instagram", "shortcut", "x", 1),
            ("linkedin", "shortcut", "qr", 1),
            ("tiktok", "shortcut", "instagram", 1),
        ])
