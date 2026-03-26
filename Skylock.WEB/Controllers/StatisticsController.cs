using Microsoft.AspNetCore.Mvc;
using Skylock.ApplicationServices.Base;

namespace Skylock.WEB.Controllers
{
    [ApiController]
    [Route("/api/Statistics")]
    public class StatisticsController : Controller
    {
        private readonly IStatisticsApplicationService _statisticsApplicationService;

        public StatisticsController(IStatisticsApplicationService statisticsApplicationService)
        {
            _statisticsApplicationService = statisticsApplicationService;
        }
        [HttpGet("GetUsedSpace")]
        public async Task<IActionResult> GetUsedSpace()
        {
            return await _statisticsApplicationService.GetUsedSpace();
        }

        [HttpGet("GetAmountOfFiles")]
        public async Task<IActionResult> GetAmountOfFiles()
        {
            return await _statisticsApplicationService.GetAmountOfFiles();
        }
    }
}
