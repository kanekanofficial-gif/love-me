# Build the original Python/Pygame animation for the browser.
FROM python:3.11-slim AS wasm-builder
WORKDIR /src

RUN python -m pip install --no-cache-dir pygbag==0.9.3

COPY love.py ./love.py
COPY miniapp ./miniapp

# Keep the animation source itself untouched; package it as an importable module.
RUN cp love.py miniapp/love_core.py \
    && python -m py_compile miniapp/main.py miniapp/love_core.py \
    && python -m pygbag --build --ume_block=0 --PYBUILD=3.11 --title "Для тебя ❤️" --app_name miniapp miniapp \
    && test -s miniapp/build/web/index.html \
    && test -s miniapp/build/web/miniapp.apk \
    && python - <<'PY'
from pathlib import Path
import zipfile

apk = Path("miniapp/build/web/miniapp.apk")
with zipfile.ZipFile(apk) as archive:
    names = archive.namelist()
    assert any(name.endswith("main.py") for name in names), names
    source_name = next((name for name in names if name.endswith("love_core.py")), None)
    assert source_name, "love_core.py is missing from the generated WASM package"
    source = archive.read(source_name).decode("utf-8")
    for marker in ("class Love:", "def render(self, frame, T, dt):", "N_OUTLINE = 1000", "N_FILL = 2300"):
        assert marker in source, f"Original renderer marker missing: {marker}"
print(f"Verified original love.py in WASM package ({apk.stat().st_size} bytes)")
PY
RUN python - <<'PY'
from pathlib import Path
import re

page = Path("miniapp/build/web/index.html")
html = page.read_text(encoding="utf-8")

# Use the CDN matching the Pygbag version used by this build.
html = html.replace(
    "https://pygame-web.github.io/archives/0.9/",
    "https://pygame-web.github.io/cdn/0.9.3/",
)

# The animation is silent, so don't block startup waiting for an audio gesture.
html, removed = re.subn(
    r"(?ms)^[ \\t]*if not platform\\.window\\.MM\\.UME:\\s*\\n.*?^[ \\t]*# cleanup\\s*\\n",
    "    # Silent animation: no audio gesture is required.\\n    # cleanup\\n",
    html,
)
if removed != 1:
    raise SystemExit(f"Expected one Pygbag media-gesture gate, found {removed}")

html = html.replace("autorun : 0", "autorun : 1")
html = html.replace("powderblue", "#07000f").replace("#7f7f7f", "#07000f")
html = html.replace("<title>miniapp</title>", "<title>Для тебя ❤️</title>")

# Keep the technical loader and its green controls out of the presentation.
html = html.replace(
    "</style>",
    """#transfer, #status, #progress, #pyconsole, button { display: none !important; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #07000f !important; }
    </style>""",
    1,
)

page.write_text(html, encoding="utf-8")
PY

# Runtime only needs Node to serve the built Mini App and handle Telegram updates.
FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY public ./public
COPY --from=wasm-builder /src/miniapp/build/web ./public/wasm

EXPOSE 3000
CMD ["npm", "start"]
