FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY server.js .
COPY config/ ./config/
COPY models/ ./models/
COPY controllers/ ./controllers/
COPY routes/ ./routes/
COPY middleware/ ./middleware/

RUN mkdir -p /data

EXPOSE 4000

CMD ["node", "server.js"]
