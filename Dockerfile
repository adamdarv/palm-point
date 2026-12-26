FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock ./
COPY packages/client/package.json packages/client/
COPY packages/core/package.json packages/core/
COPY packages/client-webserver/package.json packages/client-webserver/
RUN bun install --frozen-lockfile

COPY packages ./packages
RUN bun run client:build
RUN bun run client-webserver:build

WORKDIR /app
EXPOSE 3000
CMD ["bun", "run", "client-webserver:start"]
