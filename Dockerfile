FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
RUN npm ci --no-audit --no-fund
COPY . .
ARG AKSH_RELEASE_COMMIT=""
RUN AKSH_RELEASE_COMMIT="$AKSH_RELEASE_COMMIT" npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=3001
WORKDIR /app
COPY --from=build --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/backend ./backend
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/dist-ssr/admin-shell.html ./dist-ssr/admin-shell.html
USER node
EXPOSE 3001
CMD ["node", "backend/src/index.js"]
