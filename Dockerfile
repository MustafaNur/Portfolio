# --- Derleme aşaması ---
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Önce sadece proje dosyası: paketler değişmedikçe restore katmanı önbellekten gelir.
COPY MyPortfolio.csproj ./
RUN dotnet restore

COPY . ./
RUN dotnet publish -c Release -o /app/publish --no-restore

# --- Çalışma aşaması ---
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# İmajın varsayılan kullanıcısı root olmayan "app"; uygulama 8080 portunu dinler.
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

COPY --from=build /app/publish ./
USER $APP_UID

ENTRYPOINT ["dotnet", "MyPortfolio.dll"]
