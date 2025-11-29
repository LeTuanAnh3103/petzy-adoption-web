# Frontend Dockerfile: Build Vite app and serve
FROM node:18-bullseye AS build
WORKDIR /app
COPY frontend/package.json ./package.json
RUN npm install
COPY frontend/ .
RUN npm run build

# Use a lightweight web server to serve static files
FROM nginx:stable-alpine
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist/ .
# Provide default nginx config to serve single-page app
COPY --from=build /app/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
