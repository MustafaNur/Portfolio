# 1. Çalıştırma ortamı (Runtime)
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

# 2. Derleme ortamı (SDK)
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["MyWebSiteUI.csproj", "./"]
RUN dotnet restore "MyWebSiteUI.csproj"
COPY . .
RUN dotnet build "MyWebSiteUI.csproj" -c Release -o /app/build

# 3. Publish aşaması
FROM build AS publish
RUN dotnet publish "MyWebSiteUI.csproj" -c Release -o /app/publish /p:UseAppHost=false

# 4. Yayına alma aşaması
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "MyWebSiteUI.dll"]