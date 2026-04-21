FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx vite build

FROM alpine:3.20
COPY --from=build /app/dist /dist
CMD ["cp", "-r", "/dist/.", "/output/"]
