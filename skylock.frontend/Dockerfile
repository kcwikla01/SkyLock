FROM node:20
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Ważne: musisz pozwolić Vite nasłuchiwać na zewnątrz kontenera
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
