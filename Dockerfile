# Build the original Python/Pygame animation for the browser.
FROM python:3.11-slim AS wasm-builder
WORKDIR /src

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core fonts-liberation \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip install --no-cache-dir pygame-ce numpy

COPY love.py ./love.py
RUN python love.py --render --size 1080x1920 && test -s love_1080x1920.mp4

# Render the original rose offline. No graphics libraries in the Node runtime.
RUN apt-get update && apt-get install -y --no-install-recommends libegl1 libegl-mesa0 libgl1 libgl1-mesa-dri \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip install --no-cache-dir moderngl==5.13.0
COPY flower.py ./
RUN LIBGL_ALWAYS_SOFTWARE=1 EGL_PLATFORM=surfaceless python flower.py && test -s flower.mp4

# Runtime only needs Node to serve the built Mini App and handle Telegram updates.
FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
RUN npm install --omit=dev

COPY server.js bot.js ./
COPY public ./public
COPY --from=wasm-builder /src/love_1080x1920.mp4 ./public/love_1080x1920.mp4

COPY --from=wasm-builder /src/flower.mp4 ./public/flower.mp4

EXPOSE 3000
CMD ["npm", "start"]
