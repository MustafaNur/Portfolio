using Business.Interfaces;
using Core.Entities;
using Microsoft.AspNetCore.Mvc;
using System.Text;

namespace MyWebSiteUI.Areas.Admin.Controllers;

[Area("Admin")]
public class BiographyController : AdminControllerBase
{
    private const long MaxCvFileSize = 10 * 1024 * 1024;
    private readonly IWebHostEnvironment _environment;
    private readonly IBiographyService _biographyService;

    public BiographyController(IBiographyService biographyService, IWebHostEnvironment environment)
    {
        _biographyService = biographyService;
        _environment = environment;
    }

    public IActionResult Index()
    {
        return View(_biographyService.TGetAll());
    }

    public IActionResult Create() => View(new Biography());

    [HttpPost]
    [RequestSizeLimit(MaxCvFileSize)]
    public async Task<IActionResult> Create(Biography model, IFormFile? cvFile)
    {
        model.BiographyCV = await SaveCvFileAsync(cvFile);
        if (!ModelState.IsValid) return View(model);
        _biographyService.TInsert(model);
        return RedirectToAction(nameof(Index));
    }

    public IActionResult Edit(int id)
    {
        var model = _biographyService.TGetById(id);
        if (model == null) return NotFound();
        return View(model);
    }

    [HttpPost]
    [RequestSizeLimit(MaxCvFileSize)]
    public async Task<IActionResult> Edit(Biography model, IFormFile? cvFile)
    {
        var previousCv = _biographyService.TGetById(model.BiographyID)?.BiographyCV;
        if (cvFile is not null && cvFile.Length > 0)
        {
            var newCv = await SaveCvFileAsync(cvFile);
            if (newCv is null) return View(model);
            model.BiographyCV = newCv;
        }

        if (!ModelState.IsValid) return View(model);
        _biographyService.TUpdate(model);
        DeleteCvFile(previousCv);
        return RedirectToAction(nameof(Index));
    }

    public IActionResult Delete(int id)
    {
        var model = _biographyService.TGetById(id);
        if (model == null) return NotFound();
        _biographyService.TDelete(model);
        DeleteCvFile(model.BiographyCV);
        return RedirectToAction(nameof(Index));
    }

    private async Task<string?> SaveCvFileAsync(IFormFile? cvFile)
    {
        if (cvFile is null || cvFile.Length == 0) return null;

        if (cvFile.Length > MaxCvFileSize || !string.Equals(Path.GetExtension(cvFile.FileName), ".pdf", StringComparison.OrdinalIgnoreCase))
        {
            ModelState.AddModelError("cvFile", "Sadece 10 MB boyutuna kadar PDF dosyaları yüklenebilir.");
            return null;
        }

        await using var input = cvFile.OpenReadStream();
        var header = new byte[5];
        var bytesRead = await input.ReadAsync(header);
        if (bytesRead < header.Length || Encoding.ASCII.GetString(header) != "%PDF-")
        {
            ModelState.AddModelError("cvFile", "Geçerli bir PDF dosyası seçin.");
            return null;
        }

        var uploadDirectory = Path.Combine(_environment.WebRootPath, "uploads", "cv");
        Directory.CreateDirectory(uploadDirectory);
        var fileName = $"{Guid.NewGuid():N}.pdf";
        var filePath = Path.Combine(uploadDirectory, fileName);
        input.Position = 0;
        await using var output = System.IO.File.Create(filePath);
        await input.CopyToAsync(output);
        return $"~/uploads/cv/{fileName}";
    }

    private void DeleteCvFile(string? cvPath)
    {
        if (string.IsNullOrWhiteSpace(cvPath) || !cvPath.StartsWith("~/uploads/cv/", StringComparison.OrdinalIgnoreCase)) return;

        var fileName = Path.GetFileName(cvPath);
        var filePath = Path.Combine(_environment.WebRootPath, "uploads", "cv", fileName);
        if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
    }
}
