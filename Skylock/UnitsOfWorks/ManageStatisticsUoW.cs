using Microsoft.EntityFrameworkCore;
using Skylock.Database.DbContext;
using Skylock.Database.Models;
using Skylock.UnitsOfWorks.Base;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Skylock.UnitsOfWorks
{
    public class ManageStatisticsUoW : IManageStatisticsUoW
    {
        private readonly SkylockDbContext _dbContext;

        public ManageStatisticsUoW(SkylockDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<int> GetAmountOfFiles(string keycloakId)
        {
            var fileCount = await _dbContext.Files
            .Where(file => file.OwnerId == keycloakId && !file.IsDirectory)
            .CountAsync();

            return fileCount;
        }

        public async Task<StatisticsDTO> GetUsedSpace(string keycloakId)
        {
            var usedSpace = await _dbContext.Files
            .Where(file => file.OwnerId.Equals(keycloakId) && !file.IsDirectory)
            .SumAsync(file => file.Size);

            return new StatisticsDTO
            {
                UsedSpace = usedSpace / (1024.0 * 1024.0) // MB
            };
        }
    }
}
