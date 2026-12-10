using System.ComponentModel.DataAnnotations;

namespace MyPortfolio.Models;

public sealed class ContactForm
{
    [Required(ErrorMessage = "Lütfen adınızı yazın.")]
    [StringLength(80, ErrorMessage = "Ad en fazla 80 karakter olabilir.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Lütfen e-posta adresinizi yazın.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi yazın.")]
    [StringLength(120)]
    public string Email { get; set; } = "";

    [StringLength(120, ErrorMessage = "Konu en fazla 120 karakter olabilir.")]
    public string? Subject { get; set; }

    [Required(ErrorMessage = "Lütfen bir mesaj yazın.")]
    [StringLength(4000, MinimumLength = 10, ErrorMessage = "Mesaj 10 ile 4000 karakter arasında olmalı.")]
    public string Message { get; set; } = "";

    /// <summary>
    /// Gizli tuzak alanı (honeypot). Gerçek ziyaretçi bu alanı görmez ve boş bırakır.
    /// </summary>
    public string? Website { get; set; }
}
