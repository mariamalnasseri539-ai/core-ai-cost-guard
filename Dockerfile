FROM node:24-alpine

WORKDIR /app

COPY package.json ./
COPY backend/package*.json ./backend/
RUN npm --prefix backend install --omit=dev

COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install
COPY frontend ./frontend
RUN npm --prefix frontend run build

COPY backend ./backend
RUN mkdir -p /app/backend/data

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

CMD ["node", "--no-warnings", "backend/src/server.js"]
