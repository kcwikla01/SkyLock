# Używamy lekkiej wersji Node.js
FROM node:20-alpine

# Ustawiamy katalog roboczy na /app
# Wszystkie pliki projektu wylądują bezpośrednio w /app (np. /app/src, /app/package.json)
WORKDIR /app

# Kopiujemy pliki z listą zależności
# Robimy to przed kopiowaniem reszty kodu, aby Docker mógł zapisać warstwę node_modules w cache
COPY package*.json ./

# Instalujemy zależności (wewnątrz kontenera)
RUN npm install

# Kopiujemy całą resztę plików projektu z Twojego komputera do kontenera
COPY . .

# Informujemy Dockera, że aplikacja nasłuchuje na porcie 5173
EXPOSE 5173

# Uruchamiamy Vite w trybie deweloperskim
# Flaga --host 0.0.0.0 jest NIEZBĘDNA, abyś mógł wejść na stronę z poziomu przeglądarki na hoście
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
