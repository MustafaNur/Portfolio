namespace MyPortfolio.Models;

/// <summary>
/// Sitedeki tüm metinler. Data/portfolio.json dosyasından okunur.
/// </summary>
public sealed class PortfolioContent
{
    public SiteInfo Site { get; set; } = new();
    public Profile Profile { get; set; } = new();
    public Biography Biography { get; set; } = new();
    public List<Project> Projects { get; set; } = [];

    /// <summary>Boş bırakılırsa "Hizmetler" bölümü ve menü öğesi gizlenir.</summary>
    public List<Service> Services { get; set; } = [];

    public ContactInfo Contact { get; set; } = new();
    public List<SocialLink> Socials { get; set; } = [];
}

public sealed class SiteInfo
{
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public string Language { get; set; } = "tr";

    /// <summary>Ana renk; CSS'teki --main-color değişkenine yazılır.</summary>
    public string MainColor { get; set; } = "#ffcc0d";

    /// <summary>Sosyal medya paylaşım görseli (Open Graph), wwwroot'a göre yol.</summary>
    public string? OgImage { get; set; }

    /// <summary>Yayındaki adres (ör. https://adsoyad.dev). Open Graph için.</summary>
    public string? BaseUrl { get; set; }
}

public sealed class Profile
{
    public string Name { get; set; } = "";
    public string Initials { get; set; } = "";
    public string Title { get; set; } = "";
    public string Intro { get; set; } = "";
    public string Photo { get; set; } = "";
    public string? Signature { get; set; }
}

public sealed class Biography
{
    public List<string> Paragraphs { get; set; } = [];
    public List<InfoItem> Info { get; set; } = [];
    public string? CvFile { get; set; }
    public List<Experience> Experience { get; set; } = [];
    public List<Education> Education { get; set; } = [];

    /// <summary>Boş bırakılırsa "Sertifikalar" sekmesi gizlenir.</summary>
    public List<Certificate> Certificates { get; set; } = [];

    public List<SkillGroup> Skills { get; set; } = [];
}

public sealed class Certificate
{
    public string Name { get; set; } = "";
    public string Issuer { get; set; } = "";

    /// <summary>Alındığı tarih ya da "Devam ediyor".</summary>
    public string Date { get; set; } = "";

    /// <summary>Sertifikanın doğrulama/görüntüleme linki (isteğe bağlı).</summary>
    public string? Url { get; set; }
}

public sealed class InfoItem
{
    public string Label { get; set; } = "";
    public string Value { get; set; } = "";
    public string? Url { get; set; }
}

public sealed class Experience
{
    public string Company { get; set; } = "";
    public string Position { get; set; } = "";
    public string Period { get; set; } = "";
    public string Description { get; set; } = "";
}

public sealed class Education
{
    public string School { get; set; } = "";
    public string Department { get; set; } = "";
    public string Period { get; set; } = "";
    public string? Description { get; set; }
}

public sealed class SkillGroup
{
    public string Title { get; set; } = "";
    public List<Skill> Items { get; set; } = [];
}

public sealed class Skill
{
    public string Name { get; set; } = "";

    /// <summary>0-100 arası. Boşsa yalnızca etiket olarak gösterilir.</summary>
    public int? Level { get; set; }
}

public sealed class Project
{
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string Category { get; set; } = "";
    public List<string> Technologies { get; set; } = [];
    public string Image { get; set; } = "";
    public string? GitHubUrl { get; set; }
    public string? LiveUrl { get; set; }
}

public sealed class Service
{
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public string Icon { get; set; } = "code";
}

public sealed class ContactInfo
{
    public string Email { get; set; } = "";
    public string Location { get; set; } = "";
    public string? Intro { get; set; }
}

public sealed class SocialLink
{
    /// <summary>github, linkedin, instagram, x, email, medium</summary>
    public string Type { get; set; } = "";
    public string Url { get; set; } = "";
    public string Label { get; set; } = "";
}
