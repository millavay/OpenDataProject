# Step 1: install the locked dependencies, check the project, and build the site.
# This stage needs Node. It is not included in the running web server image.
FROM node:24-alpine AS build
WORKDIR /app

# Copy these first so Docker can reuse dependencies when only our code changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run format:check && npm test && npm run build

# Step 2: serve only the finished website and its prepared JSON datasets.
# This Nginx image runs as a regular user rather than root.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

# Local default. Render can override PORT when it starts the container.
ENV PORT=8080
# Only replace PORT in the template; leave Nginx variables such as $uri intact.
ENV NGINX_ENVSUBST_FILTER=^PORT$

COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1

CMD ["nginx", "-g", "daemon off;"]
