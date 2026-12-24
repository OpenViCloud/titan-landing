FROM --platform=$BUILDPLATFORM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm run check-dist && node scripts/inline-scripts.mjs

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/security-headers.conf.template /etc/nginx/
COPY --chmod=755 render-security-headers.sh /docker-entrypoint.d/40-render-security-headers.sh
EXPOSE 80
