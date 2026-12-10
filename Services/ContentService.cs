using System.Text.Json;
using MyPortfolio.Models;

namespace MyPortfolio.Services;

public interface IContentService
{
    PortfolioContent Get();
}

/// <summary>
/// Data/portfolio.json dosyasını okur ve bellekte tutar.
/// Dosya değişince (son yazma zamanına bakarak) yeniden okur; uygulamayı yeniden başlatmak gerekmez.
/// </summary>
public sealed class ContentService(IWebHostEnvironment env, ILogger<ContentService> logger) : IContentService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    private readonly string _path = Path.Combine(env.ContentRootPath, "Data", "portfolio.json");
    private readonly Lock _lock = new();
    private PortfolioContent? _cached;
    private DateTime _cachedAt;

    public PortfolioContent Get()
    {
        var lastWrite = File.GetLastWriteTimeUtc(_path);

        lock (_lock)
        {
            if (_cached is not null && lastWrite == _cachedAt)
                return _cached;

            try
            {
                using var stream = File.OpenRead(_path);
                _cached = JsonSerializer.Deserialize<PortfolioContent>(stream, JsonOptions)
                          ?? throw new InvalidOperationException("portfolio.json boş.");
                _cachedAt = lastWrite;
            }
            catch (Exception ex) when (_cached is not null)
            {
                // Dosya yarım kaydedildiyse son geçerli içerikle devam et.
                logger.LogError(ex, "portfolio.json okunamadı, önceki içerik kullanılıyor.");
            }

            return _cached;
        }
    }
}
