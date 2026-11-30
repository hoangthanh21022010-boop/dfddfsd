FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
RUN npx playwright install --with-deps chromium
COPY . .
RUN mkdir -p /app/data /app/sessions && chmod 700 /app/data /app/sessions
EXPOSE 3000
CMD ["npm", "start"]
