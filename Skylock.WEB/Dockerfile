# Etap budowania
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# 1. Kopiujemy pliki projektów (zwróć uwagę na małe 'l')
COPY ["Skylock.WEB/Skylock.WEB.csproj", "Skylock.WEB/"]
COPY ["Skylock.Database/Skylock.Database.csproj", "Skylock.Database/"]
COPY ["Skylock/Skylock.csproj", "Skylock/"]

# 2. Przywracamy zależności
RUN dotnet restore "Skylock.WEB/Skylock.WEB.csproj"

# 3. Kopiujemy całą resztę plików
COPY . .

# 4. Publikujemy projekt WEB
WORKDIR "/src/Skylock.WEB"
RUN dotnet publish "Skylock.WEB.csproj" -c Release -o /app/publish

# Etap uruchamiania
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Skylock.WEB.dll"]
