using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Skylock.ApplicationServices.Base;
using Skylock.UnitsOfWorks.Base;
using Skylock.WEB.Extensions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Skylock.ApplicationServices
{
    public class StatisticsApplicationService : IStatisticsApplicationService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IManageUserUoW _manageUserUoW;
        private readonly IManageStatisticsUoW _manageStatisticsUoW;


        public StatisticsApplicationService(IHttpContextAccessor httpContextAccessor, IManageUserUoW manageUserUoW, IManageStatisticsUoW manageStatisticsUoW)
        {
            _httpContextAccessor = httpContextAccessor;
            _manageUserUoW = manageUserUoW;
            _manageStatisticsUoW = manageStatisticsUoW;
        }

        public async Task<IActionResult> GetAmountOfFiles()
        {
            var userLoginDto = ClaimsPrincipalExtensions.ToUserLoginDto(_httpContextAccessor.HttpContext.User);
            var user = await _manageUserUoW.CheckIfUserExist(userLoginDto);
            if (user == null)
            {
                return new NotFoundObjectResult("User not exist");
            }

            int AmountOfFiles = await _manageStatisticsUoW.GetAmountOfFiles(userLoginDto.KeycloakId);


            return new OkObjectResult(AmountOfFiles);
        }

        public async Task<IActionResult> GetUsedSpace()
        {
            var userLoginDto = ClaimsPrincipalExtensions.ToUserLoginDto(_httpContextAccessor.HttpContext.User);
            var user = await _manageUserUoW.CheckIfUserExist(userLoginDto);
            if (user == null)
            {
                return new NotFoundObjectResult("User not exist");
            }

            var UsedSpace = await _manageStatisticsUoW.GetUsedSpace(userLoginDto.KeycloakId);


            return new OkObjectResult(UsedSpace);
        }

    }
}
