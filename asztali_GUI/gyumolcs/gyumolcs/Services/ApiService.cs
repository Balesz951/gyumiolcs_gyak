using System.Collections.Generic;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using gyumolcs.Models;

namespace gyumolcs.Services
{
    public class ApiService
    {
        private readonly HttpClient client = new HttpClient
        {
            BaseAddress = new System.Uri("http://localhost:5000/")
        };

        public async Task<List<Gyumolcs>> GetFruits()
            => await client.GetFromJsonAsync<List<Gyumolcs>>("fruits");

        public async Task AddFruit(Gyumolcs gyumolcs)
            => await client.PostAsJsonAsync("fruits", gyumolcs);

        public async Task UpdateFruit(long id, Gyumolcs gyumolcs)
            => await client.PutAsJsonAsync($"fruits/{id}", gyumolcs);

        public async Task DeleteFruit(long id)
            => await client.DeleteAsync($"fruits/{id}");
    }
}
