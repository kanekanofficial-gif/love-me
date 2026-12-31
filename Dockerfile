# Build the original Python/Pygame animation for the browser.
FROM python:3.11-slim AS wasm-builder
WORKDIR /src

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core fonts-liberation \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip install --no-cache-dir pygame-ce numpy

COPY love.py ./love.py
RUN python love.py --render --size 1080x1920 && test -s love_1080x1920.mp4

# The MP4 is rendered by the original Python source above; no JS recreation.
 
# Runtime only needs Node to serve the built Mini App and handle Telegram updates.
FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY public ./public
COPY --from=wasm-builder /src/love_1080x1920.mp4 ./public/love_1080x1920.mp4

EXPOSE 3000
CMD ["npm", "start"]
