# --- Tahap 1: Build React App ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Tahap 2: Sajikan via Nginx ---
FROM nginx:1.25-alpine
# Salin hasil build React ke folder web root Nginx
COPY --from=builder /app/dist /usr/share/nginx/html
# Salin konfigurasi custom Nginx untuk handle React Router SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
