using System.Web.Http;
using Npgsql;
using System.Data;

namespace DBConnectAjax.Models
{
    // Employee model class
    public class moviesModel
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Genre { get; set; }
        public decimal imdb { get; set; }
        public string role { get; set; }
        public int price { get; set; }

        public byte[] image { get; set; }

        public int availabletickets { get; set; }
    }

}
