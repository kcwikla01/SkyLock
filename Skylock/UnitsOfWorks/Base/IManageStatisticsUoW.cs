using Skylock.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Skylock.UnitsOfWorks.Base
{
    public interface IManageStatisticsUoW : IUnitOfWork
    {
        Task <int> GetAmountOfFiles(string keycloakId);
        Task<StatisticsDTO> GetUsedSpace(string keycloakId);
    }
}
