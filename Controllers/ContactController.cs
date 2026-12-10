using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MyPortfolio.Models;
using MyPortfolio.Services;

namespace MyPortfolio.Controllers;

[Route("contact")]
public sealed class ContactController(IEmailSender emailSender, ILogger<ContactController> logger) : Controller
{
    private const string SuccessMessage = "Mesajınız gönderildi. Teşekkürler!";

    [HttpPost]
    [ValidateAntiForgeryToken]
    [EnableRateLimiting("contact")]
    public async Task<IActionResult> Send([FromForm] ContactForm form, CancellationToken ct)
    {
        // Gizli alan doluysa istek bir bottan geliyordur: sessizce yok say.
        if (!string.IsNullOrEmpty(form.Website))
        {
            logger.LogInformation("Honeypot alanı dolu geldi, mesaj yok sayıldı.");
            return Ok(new { ok = true, message = SuccessMessage });
        }

        if (!ModelState.IsValid)
        {
            var errors = ModelState
                .Where(e => e.Value?.Errors.Count > 0 && e.Key.Length > 0)
                .ToDictionary(
                    e => char.ToLowerInvariant(e.Key[0]) + e.Key[1..],
                    e => e.Value!.Errors.Select(x => x.ErrorMessage).ToArray());

            return BadRequest(new { ok = false, message = "Lütfen formdaki hataları düzeltin.", errors });
        }

        try
        {
            await emailSender.SendContactAsync(form, ct);
            return Ok(new { ok = true, message = SuccessMessage });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "İletişim e-postası gönderilemedi.");
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                ok = false,
                message = "Mesaj şu an gönderilemedi. Lütfen daha sonra tekrar deneyin veya doğrudan e-posta gönderin."
            });
        }
    }
}
