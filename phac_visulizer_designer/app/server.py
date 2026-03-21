from __future__ import annotations

import logging
import os
from pathlib import Path

import requests
from flask import Flask, Response, jsonify, send_from_directory

PACKAGE_ROOT = Path(__file__).resolve().parents[1]
CONTAINER_STATIC_DIR = Path("/opt/phac-designer/web")
STATIC_DIR = (
    CONTAINER_STATIC_DIR
    if CONTAINER_STATIC_DIR.exists()
    else PACKAGE_ROOT / "web"
)
SUPERVISOR_CORE_API = os.getenv("SUPERVISOR_CORE_API", "http://supervisor/core/api")
SUPERVISOR_TOKEN = os.getenv("SUPERVISOR_TOKEN", "")
PORT = int(os.getenv("PORT", "8099"))

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(message)s",
)
LOGGER = logging.getLogger("phac_visulizer_designer")

app = Flask(__name__, static_folder=str(STATIC_DIR), static_url_path="")


def proxy_home_assistant(path: str) -> Response:
    if not SUPERVISOR_TOKEN:
        LOGGER.error("SUPERVISOR_TOKEN is not available in the add-on environment.")
        return jsonify({"error": "Supervisor token missing."}), 500

    try:
        response = requests.get(
            f"{SUPERVISOR_CORE_API}/{path.lstrip('/')}",
            headers={
                "Authorization": f"Bearer {SUPERVISOR_TOKEN}",
                "Content-Type": "application/json",
            },
            timeout=30,
        )
    except requests.RequestException as err:
        LOGGER.exception("Failed to proxy Home Assistant API request: %s", err)
        return jsonify({"error": "Failed to reach Home Assistant."}), 502

    headers = {"Content-Type": response.headers.get("Content-Type", "application/json")}
    return Response(response.content, status=response.status_code, headers=headers)


@app.get("/health")
def health() -> Response:
    return jsonify({"status": "ok"})


@app.get("/api/states")
def states() -> Response:
    return proxy_home_assistant("/states")


@app.get("/")
def index() -> Response:
    return send_from_directory(STATIC_DIR, "designer.html")


@app.get("/<path:asset_path>")
def assets(asset_path: str) -> Response:
    target = STATIC_DIR / asset_path
    if target.is_file():
        return send_from_directory(STATIC_DIR, asset_path)
    return send_from_directory(STATIC_DIR, "designer.html")


if __name__ == "__main__":
    LOGGER.info("Starting PHAC Visulizer Designer on port %s", PORT)
    app.run(host="0.0.0.0", port=PORT)
