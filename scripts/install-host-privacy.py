"""Install repository rules without replacing host-managed Apache directives."""
import os
from pathlib import Path
import sys
import tempfile

root = Path(sys.argv[1])
rules = Path(__file__).resolve().parents[1] / "server/privacy.conf"
path = root / ".htaccess"
current = path.read_text() if path.exists() else ""
start = "# BEGIN portfolio privacy\n"
end = "# END portfolio privacy\n"
if start in current or end in current:
    if current.count(start) != 1 or current.count(end) != 1:
        raise ValueError("Incomplete managed block")
    before, managed = current.split(start)
    _, after = managed.split(end)
    current = before + after
content = start + rules.read_text() + end + current
with tempfile.NamedTemporaryFile(mode="w", dir=root, delete=False) as temp:
    temp.write(content)
os.chmod(temp.name, path.stat().st_mode & 0o777 if path.exists() else 0o644)
os.replace(temp.name, path)
