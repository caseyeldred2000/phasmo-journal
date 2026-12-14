# Ghosty runs from the repo root so it can share Phasmo Journal's game data.
FROM node:22-slim
WORKDIR /app
COPY bots/ghosty/package.json bots/ghosty/package-lock.json ./bots/ghosty/
RUN cd bots/ghosty && npm ci --omit=dev
COPY src/data ./src/data
COPY src/lib/filter.ts src/lib/config.ts ./src/lib/
COPY bots/ghosty/src ./bots/ghosty/src
COPY bots/ghosty/tsconfig.json ./bots/ghosty/
WORKDIR /app/bots/ghosty
CMD ["npx", "tsx", "src/index.ts"]
