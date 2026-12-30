#!/usr/bin/env python3
"""Inject fork-specific Firefox AMO metadata into public/manifest.firefox.json
during release builds so the tracked manifest stays conflict-free with upstream."""

from __future__ import annotations

import json
from pathlib import Path

MANIFEST_PATH = Path("public/manifest.firefox.json")
PKG_PATH = Path("package.json")

FORK_GECKO = {
    "id": "finalpi@outlook.com",
    "update_url": "https://finalpi.github.io/kiss-translator/firefox-updates.json",
    "strict_min_version": "140.0",
    "data_collection_permissions": {
        "required": [
            "websiteContent",
            "authenticationInfo",
            "browsingActivity",
        ],
        "optional": [
            "technicalAndInteraction",
        ],
    },
}


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    pkg = json.loads(PKG_PATH.read_text(encoding="utf-8"))

    manifest["name"] = "KISS Translator (finalpi)"
    manifest["version"] = pkg["version"]
    manifest["author"] = "finalpi <finalpi@outlook.com>"
    manifest["homepage_url"] = "https://github.com/finalpi/kiss-translator"

    bss = manifest.setdefault("browser_specific_settings", {})
    gecko = bss.setdefault("gecko", {})
    gecko.update(FORK_GECKO)
    bss.setdefault("gecko_android", {})["strict_min_version"] = "142.0"

    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Applied fork Firefox manifest overlay (version={pkg['version']})")


if __name__ == "__main__":
    main()
