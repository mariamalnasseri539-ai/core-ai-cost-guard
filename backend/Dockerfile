FROM node:24-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --production

COPY src ./src
RUN mkdir -p /app/data

EXPOSE 4000
CMD ["node", "--no-warnings", "src/server.js"]
