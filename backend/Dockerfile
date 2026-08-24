# Gunakan Node.js LTS sebagai base image
FROM node:20-alpine

# Set direktori kerja di dalam kontainer
WORKDIR /app

# Salin package.json untuk instalasi dependensi terlebih dahulu (memanfaatkan cache layer)
COPY package*.json ./
RUN npm ci --only=production

# Salin seluruh kode backend
COPY . .

# Ekspos port backend
EXPOSE 5000

# Jalankan server
CMD ["node", "server.js"]
