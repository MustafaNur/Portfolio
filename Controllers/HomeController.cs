using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using MyPortfolio.Models;
using MyPortfolio.Services;

namespace MyPortfolio.Controllers;

public class HomeController(IContentService content, IWebHostEnvironment env) : Controller
{
    public IActionResult Index()
    {
        var model = content.Get();

        // CV dosyası wwwroot'ta yoksa indirme düğmesi gösterilmez.
        var cv = model.Biography.CvFile;
        ViewData["HasCv"] = !string.IsNullOrWhiteSpace(cv)
                            && env.WebRootFileProvider.GetFileInfo(cv.TrimStart('/')).Exists;

        return View(model);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
