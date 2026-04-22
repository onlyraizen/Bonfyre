using Microsoft.AspNetCore.Mvc;

namespace Bonfyre.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Returns API status. Use this to verify the backend is running.
    /// </summary>
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            status = "ok",
            message = "Bonfyre API is running 🔥",
            timestamp = DateTime.UtcNow
        });
    }
}