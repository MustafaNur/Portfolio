using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using MyPortfolio.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

builder.Services.AddSingleton<IContentService, ContentService>();
builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection(SmtpOptions.Section));
builder.Services.AddTransient<IEmailSender, EmailSender>();

builder.Services.AddAntiforgery(o => o.HeaderName = "RequestVerificationToken");

// Render gibi bir proxy arkasında: ziyaretçinin gerçek IP'si ve https bilgisi proxy'nin
// eklediği X-Forwarded-For / X-Forwarded-Proto başlıklarından okunur.
// Proxy'nin IP adresleri sabit olmadığı için bilinen proxy listesi boşaltılır; buna karşılık
// ForwardLimit = 1 ile yalnızca listenin en sonundaki, yani proxy'nin kendisinin eklediği
// değere güvenilir. Ziyaretçinin elle yazdığı sahte değerler listenin başında kalır, kullanılmaz.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.ForwardLimit = 1;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

// İletişim formu: IP başına dakikada en fazla 3 mesaj.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("contact", http =>
        RateLimitPartition.GetFixedWindowLimiter(
            http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 3,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));
    options.OnRejected = async (ctx, ct) =>
    {
        ctx.HttpContext.Response.ContentType = "application/json; charset=utf-8";
        await ctx.HttpContext.Response.WriteAsync(
            """{"ok":false,"message":"Çok fazla mesaj gönderdiniz. Lütfen bir dakika sonra tekrar deneyin."}""", ct);
    };
});

var app = builder.Build();

// En başta olmalı: sonraki her adım (HTTPS yönlendirmesi, mesaj sınırı, loglar) gerçek IP'yi görsün.
app.UseForwardedHeaders();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting();
app.UseRateLimiter();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();
