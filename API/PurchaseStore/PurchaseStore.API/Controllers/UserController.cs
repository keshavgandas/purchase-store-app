using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using PurchaseStore.Models;
using PurchaseStore.Services.Interface;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PurchaseStore.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IConfiguration _configuration;
        public UserController(IUserService userService, IConfiguration configuration)
        {
            _userService = userService;
            _configuration = configuration;
        }


        [HttpPost]
        public IActionResult InsertOrUpdateUser(UserModel user)
        {
            var response = new ResponseModel();
            try
            {
                var result = _userService.InsertOrUpdateUser(user);
                if(result == 0 || result == 1)
                {
                    response.Success = true;
                    response.Status = "Ok";
                }
                else
                {
                    response.Success = false;
                    response.Status = "Failed";
                }
                return Ok(response);
            }
            catch(Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize]
        [HttpGet]
        public IActionResult GetProfile()
        {
            var response = new ResponseModel();
            try
            {
                // 1. Token se email claim read karo
                var email = User.FindFirst(ClaimTypes.Email)?.Value;

                if (string.IsNullOrEmpty(email))
                {
                    response.Success = false;
                    response.Status = "Email claim not found";
                    return Unauthorized(response);
                }

                // 2. Existing service se saare users lao, usme se current user filter karo
                var users = _userService.GetUsers();
                // 3. Current user filter karo (sirf Email se)
                var currentUser = users.FirstOrDefault(u =>
                    string.Equals(u.Email, email, StringComparison.OrdinalIgnoreCase));

                if (currentUser == null)
                {
                    response.Success = false;
                    response.Status = "User not found";
                    return NotFound(response);
                }

                // 3. Jo fields UI me dikhani hain, unka ek light object bana lo (optional)
                var profileDto = new
                {
                    currentUser.FirstName,
                    currentUser.LastName,
                    currentUser.Email,
                    currentUser.PhoneNumber,
                    currentUser.Address,
                    currentUser.RoleId
                };

                response.Success = true;
                response.Status = "Ok";
                response.Result = profileDto;

                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet]
        public IActionResult AuthenticateUser(string email, string password)
        {
            try
            {
                var response = new ResponseModel();
                var result = _userService.AuthenticateUser(email, password);

                // Check if user exists
                if (result != null && !String.IsNullOrEmpty(result.Email))
                {
                    var claim = new List<Claim>
                    {
                        new Claim(ClaimTypes.Email, result.Email),
                        
                        // --- FIX IS HERE (Important) ---
                        // Pehle yahan result.FirstName tha, ab hum Id bhej rahe hain
                        new Claim(ClaimTypes.NameIdentifier, result.Id.ToString()),
                        new Claim("Id", result.Id.ToString()), // Extra safety ke liye
                        // -------------------------------

                        new Claim(ClaimTypes.NameIdentifier, result.FirstName), // Name dikhane ke liye rakh sakte ho but logic Id pe chalega
                        new Claim(ClaimTypes.Role, result.RoleName),
                    };

                    var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
                    var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

                    var secToken = new JwtSecurityToken(_configuration["Jwt:Issuer"],
                        claims: claim,
                        expires: DateTime.Now.AddMonths(1),
                        signingCredentials: credentials,
                        audience: _configuration["Jwt:Audience"]
                    );
                    var token = new JwtSecurityTokenHandler().WriteToken(secToken);

                    response.Success = true;
                    response.Status = "Ok";
                    response.Result = token;
                }
                else
                {
                    response.Success = false;
                    response.Status = "Failed";
                }
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest($"{ex.Message}");
            }
        }

        [Authorize]
        [HttpGet]
        public IActionResult GetAllUser()
        {
            var response = new ResponseModel();
            try
            {
                var user = _userService.GetUsers();
                if (user.Any())
                {
                    response.Success = true;
                    response.Status = "Ok";
                    response.Result = user;
                }
                else
                {
                    response.Success = false;
                    response.Status = "Failed";
                }
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet]
        public IActionResult GetAdminNavItems()
        {
            var response = new ResponseModel();
            try
            {
                var items = _userService.GetAdminNavItems();
                if(items == null)
                {
                    response.Success = false;
                    response.Status = "Failed";
                }
                else
                {
                    response.Success = true;
                    response.Status = "Ok";
                    response.Result = items;
                }
                return Ok(response);
            }
            catch(Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost]
        public IActionResult AssignRoleToUsers(AssignRoleModel model)
        {
            var response = new ResponseModel();
            try
            {
                var result = _userService.AssignRoleToUsers(model);
                if (!result)
                {
                    response.Success = false;
                    response.Status = "Failed";
                }
                else
                {
                    response.Success = true;
                    response.Status = "Ok";
                }
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
