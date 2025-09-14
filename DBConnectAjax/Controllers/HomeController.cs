using DBConnectAjax.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.DotNet.Scaffolding.Shared.Messaging;
using Newtonsoft.Json;
using Npgsql;
using System.Data;
using System.Diagnostics;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace DBConnectAjax.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly string _connectionString;
        private readonly IConfiguration _configuration;
        public HomeController(ILogger<HomeController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _configuration = configuration;
            _connectionString = _configuration.GetConnectionString("Default")!;
        }

        public IActionResult Index()
        {
            return View();
        }
        //UserLogin
        [HttpPost]
        public IActionResult UserRegister(Users data)
        {
            try
            {
                using (var connection = new NpgsqlConnection(_connectionString))
                {
                    connection.Open();
                    using (var cmd = new NpgsqlCommand("SELECT * FROM validateusers(@username, @password)", connection))
                    {
                        cmd.Parameters.AddWithValue("@username", data.username);
                        cmd.Parameters.AddWithValue("@password", data.password);

                        using (var reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                int userId = reader.GetInt32(0);
                                string firstName = reader.GetString(1);
                                string role = reader.GetString(2);
                                role = role.Trim();
                                HttpContext.Session.SetInt32("UserId", userId);
                                int userids = (int)HttpContext.Session.GetInt32("UserId")!;
                                HttpContext.Session.SetString("userrole", role);
                                ViewData["UserRole"] = role;
                                string uname = HttpContext.Session.GetString("userrole")!;
                                Console.WriteLine($"Username stored in session: {uname}");
                                Console.WriteLine("USERID" + userids);
                                if (!string.IsNullOrEmpty(role))
                                {
                                    return Json(new { success = true, role = role });
                                }
                            }
                        }
                    }

                    return Json(new { success = false, message = "Invalid username or password." });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"An error occurred: {ex.Message}");
                return Json(new { success = false, message = "An error occurred. Please try again." });
            }
        }
        //get all movies
        [HttpGet]
        public JsonResult GetEmployees()
        {
            string role = HttpContext.Session.GetString("userrole")!;
            Console.WriteLine($"Username stored in session in GetEmployees: {role}");

            List<moviesModel> employees = new List<moviesModel>();

            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();

                using (var command = new NpgsqlCommand("SELECT * FROM movies", connection))
                using (var reader = command.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        var employee = new moviesModel
                        {
                            Id = reader.GetInt32(0),
                            Name = reader.GetString(1),
                            Genre = reader.GetString(2),
                            imdb = Convert.ToDecimal(reader.GetFloat(3)),
                            price = reader.GetInt32(4),
                            image = reader["image"] as byte[],
                            //availabletickets = reader.GetInt32(6),

                        };
                        employees.Add(employee);
                    }
                }
            }
            var data = new
            {
                role = role,
                employees = employees
            };

            // Serialize the anonymous object to JSON and return
            return Json(data);
        }

        [HttpPost]
        public ActionResult PurchaseTicket([FromBody] Ticket purchase)
        {
            try
            {
                int userids = (int)HttpContext.Session.GetInt32("UserId")!;
                Console.WriteLine($"Purchase ticket: {userids}");
                using (var connection = new NpgsqlConnection(_connectionString))
                {
                    connection.Open();

                    string sql = "INSERT INTO public.\"Purchase\" (moviename, ticketprice, numberoftickets, totalprice,userid) VALUES (@MovieName, @TicketPrice, @NumberOfTickets, @TotalPrice,@userids)";
                    using (var command = new NpgsqlCommand(sql, connection))
                    {
                        // Add parameters to the command
                        command.Parameters.AddWithValue("@MovieName", purchase.mname);
                        command.Parameters.AddWithValue("@TicketPrice", purchase.mprice);
                        command.Parameters.AddWithValue("@NumberOfTickets", purchase.mtickets);
                        command.Parameters.AddWithValue("@TotalPrice", purchase.mprice * purchase.mtickets); // Calculate total price
                        command.Parameters.AddWithValue("@userids", userids); // Calculate total price


                        // Execute the command
                        command.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }
        [HttpGet]
        public IActionResult InsertData()
        {
            return View();
        }
        [HttpPost]
        public IActionResult InsertData(moviesModel emp, IFormFile moviePhoto)
        {

            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();

                using (var command = new NpgsqlCommand("SELECT insert_data(@movie_id, @movie_name, @movie_genre, @imdb_ratings, @movie_price, @movie_photo,  @availabletickets)", connection))
                {
                    command.Parameters.AddWithValue("@movie_id", emp.Id);
                    command.Parameters.AddWithValue("@movie_name", emp.Name);
                    command.Parameters.AddWithValue("@movie_genre", emp.Genre);
                    command.Parameters.AddWithValue("@imdb_ratings", emp.imdb);
                    command.Parameters.AddWithValue("@movie_price", emp.price);
                    // Convert IFormFile to byte array
                    byte[] photoBytes;
                    using (var memoryStream = new MemoryStream())
                    {
                        moviePhoto.CopyTo(memoryStream);
                        photoBytes = memoryStream.ToArray();
                    }

                    command.Parameters.AddWithValue("@movie_photo", photoBytes);
                    command.Parameters.AddWithValue("@availabletickets", emp.availabletickets);

                    int rowsAffected = (int)command.ExecuteScalar()!;
                    if (rowsAffected > 0)
                    {
                        return Json("Inserted Successfully");
                    }
                    else
                    {
                        return BadRequest("Inserted Not Successfully");
                    }
                }
            }
        }

        [HttpGet]
        public IActionResult EditData()
        {
            return View();
        }
        [HttpPut]
        public IActionResult EditData(moviesModel emp)
        {
            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();

                using (var command = new NpgsqlCommand("SELECT update_data(@movie_id, @movie_name, @movie_genre, @imdb_ratings, @movie_price, @availabletickets)", connection))
                {
                    command.Parameters.AddWithValue("@movie_id", emp.Id);
                    command.Parameters.AddWithValue("@movie_name", emp.Name);
                    command.Parameters.AddWithValue("@movie_genre", emp.Genre);
                    command.Parameters.AddWithValue("@imdb_ratings", emp.imdb);
                    command.Parameters.AddWithValue("@movie_price", emp.price);
                    command.Parameters.AddWithValue("@availabletickets", emp.availabletickets); // Add parameter for availabletickets

                    int a = (int)command.ExecuteScalar()!;
                    if (a > 0)
                    {
                        return Json("Inserted Successfully");
                    }
                    else
                    {
                        return BadRequest("Inserted Not Successfully");
                    }
                }
            }
        }
        public IActionResult DeleteData()
        {
            return View();
        }
        [HttpDelete]
        public IActionResult DeleteData(int id)
        {
            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();
                using (var command = new NpgsqlCommand("SELECT delete_movie(@movie_id)", connection))
                {
                    command.Parameters.AddWithValue("@movie_id", id);
                    int a = (int)command.ExecuteScalar()!;
                    if (a > 0)
                    {
                        return Json("Inserted Successfully");
                    }
                    else
                    {
                        return BadRequest("Inserted Not Successfully");
                    }
                }
            }
        }
        public IActionResult Privacy()
        {
            return View();
        }
        [HttpPost]
        public void Logout()
        {
            HttpContext.Session.Clear();
        }
        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }

        public IActionResult Profile()
        {
            int userId = (int)HttpContext.Session.GetInt32("UserId")!;
            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();

                using (var command = new NpgsqlCommand("SELECT firstname, lastname, emailid FROM users WHERE userid = @userId", connection))
                {
                    command.Parameters.AddWithValue("@userId", userId);

                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            string firstName = reader.GetString(0);
                            string lastName = reader.GetString(1);
                            string email = reader.GetString(2);


                            var userModel = new Users
                            {
                                username = firstName,
                                LastName = lastName,
                                Email = email
                            };
                            // Retrieve the user role from session or database
                            string userRole = HttpContext.Session.GetString("userrole");

                            // Set the user role in ViewData to make it available in the view
                            ViewData["UserRole"] = userRole;

                            // Render the Profile view with the populated model
                            return View(userModel);
                        }
                        else
                        {
                            return BadRequest("User not found"); // Handle case where user is not found
                        }
                    }
                }
            }
        }
        public IActionResult AdminView()
        {
            return View();
        }
        public IActionResult UserRegister()
        {
            return View();
        }
        public IActionResult UserView()
        {
            return View();
        }
        [HttpGet]
        public IActionResult Tickets()
        {
            int userId = (int)HttpContext.Session.GetInt32("UserId")!;
            var tickets = new List<Ticket>();

            using (var connection = new NpgsqlConnection(_connectionString))
            {
                connection.Open();

                using (var command = new NpgsqlCommand("SELECT moviename, ticketprice, numberoftickets FROM public.\"Purchase\" WHERE userid = @userId", connection))
                {
                    command.Parameters.AddWithValue("@userId", userId);

                    using (var reader = command.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            tickets.Add(new Ticket
                            {
                                mname = reader.GetString(0),
                                mprice = reader.GetInt32(1),
                                mtickets = reader.GetInt32(2)
                            });
                        }
                    }
                }
            }

            return View(tickets);
        }
        [HttpGet]
        public IActionResult GetUsername()
        {
            int userId = HttpContext.Session.GetInt32("UserId") ?? 0;

            if (userId != 0)
            {


                using (var connection = new NpgsqlConnection(_connectionString))
                {
                    connection.Open();

                    // Use parameterized query to avoid SQL injection
                    string query = "SELECT firstname, lastname FROM users WHERE userid = @userId";
                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("userId", userId);

                        using (var reader = command.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                string username = reader.GetString(0) + " " + reader.GetString(1);
                                return Json(new { username });
                            }
                            else
                            {
                                return BadRequest("User not found");
                            }
                        }
                    }
                }
            }
            else
            {
                return BadRequest("User ID not found in session");
            }
        }


    }
}
