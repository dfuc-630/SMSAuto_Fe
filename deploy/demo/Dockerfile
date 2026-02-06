FROM node:20-alpine AS build
WORKDIR /app

# Copy file manifest trước để tối ưu cache
COPY package.json package-lock.json* ./

RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy source và build
COPY . .
RUN npm run build

FROM nginx:1.25-alpine
WORKDIR /usr/share/nginx/html

# Copy static build
COPY --from=build /app/dist .

# (Tùy chọn) Có thể bake sẵn nginx conf, compose sẽ override nếu có volume
# COPY deploy/demo/app.nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
# Dùng entrypoint mặc định của nginx