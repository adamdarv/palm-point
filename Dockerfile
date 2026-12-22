FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock ./
COPY packages/client/package.json packages/client/
COPY packages/core/package.json packages/core/
RUN bun install --frozen-lockfile

COPY packages ./packages
RUN cd packages/client && bun run build

WORKDIR /app/packages/client
EXPOSE 4173
CMD ["bun", "run", "preview", "--host", "0.0.0.0", "--port", "4173"]
