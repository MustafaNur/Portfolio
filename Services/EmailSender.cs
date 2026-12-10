using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using MyPortfolio.Models;

namespace MyPortfolio.Services;

public sealed class SmtpOptions
{
    public const string Section = "Smtp";

    public string Host { get; set; } = "";
    public int Port { get; set; } = 587;
    public string User { get; set; } = "";
    public string Password { get; set; } = "";

    /// <summary>Gönderen adres (genelde User ile aynı).</summary>
    public string From { get; set; } = "";

    /// <summary>Mesajların gideceği adres. Sadece sunucu ayarında durur, tarayıcıya hiç gönderilmez.</summary>
    public string To { get; set; } = "";

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(Host) && !string.IsNullOrWhiteSpace(From) && !string.IsNullOrWhiteSpace(To);
}

public interface IEmailSender
{
    Task SendContactAsync(ContactForm form, CancellationToken ct);
}

public sealed class EmailSender(
    IOptions<SmtpOptions> options,
    IWebHostEnvironment env,
    ILogger<EmailSender> logger) : IEmailSender
{
    public async Task SendContactAsync(ContactForm form, CancellationToken ct)
    {
        var smtp = options.Value;

        if (!smtp.IsConfigured)
        {
            if (env.IsDevelopment())
            {
                // Lokalde SMTP ayarı yoksa formu test edebilmek için mesajı log'a yaz.
                logger.LogWarning("SMTP ayarlı değil. Mesaj gönderilmedi, sadece loglandı: {Name} <{Email}> | {Subject} | {Message}",
                    form.Name, form.Email, form.Subject, form.Message);
                return;
            }

            throw new InvalidOperationException("SMTP ayarları eksik (Smtp:Host, Smtp:From, Smtp:To).");
        }

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress("Portfolyo İletişim Formu", smtp.From));
        message.To.Add(MailboxAddress.Parse(smtp.To));
        // Yanıtla'ya basınca ziyaretçiye cevap gider.
        message.ReplyTo.Add(new MailboxAddress(form.Name, form.Email));
        message.Subject = string.IsNullOrWhiteSpace(form.Subject)
            ? $"Portfolyo: {form.Name} yeni mesaj gönderdi"
            : $"Portfolyo: {form.Subject}";

        message.Body = new TextPart("plain")
        {
            Text = $"""
                    Ad: {form.Name}
                    E-posta: {form.Email}
                    Konu: {form.Subject}

                    {form.Message}
                    """
        };

        using var client = new SmtpClient();
        var security = smtp.Port == 465 ? SecureSocketOptions.SslOnConnect : SecureSocketOptions.StartTls;
        await client.ConnectAsync(smtp.Host, smtp.Port, security, ct);

        if (!string.IsNullOrEmpty(smtp.User))
            await client.AuthenticateAsync(smtp.User, smtp.Password, ct);

        // MailKit 5: gönderim bir SendRequest ile yapılır.
        await client.SendAsync(new SendRequest(message), ct);
        await client.DisconnectAsync(true, ct);
    }
}
