FROM node:24-alpine
WORKDIR /app
COPY . .
ENV NODE_ENV=production DATA_DIR=/data TZ=Asia/Kolkata
RUN apk add --no-cache tzdata
EXPOSE 3000
CMD ["node","server.js"]
