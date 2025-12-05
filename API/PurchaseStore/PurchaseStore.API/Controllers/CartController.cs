using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PurchaseStore.Models;
using PurchaseStore.Services.Interface;
using System.Security.Claims;

namespace PurchaseStore.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Sirf logged-in users ke liye
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        // Helper to get User ID from Token
        private int GetUserId()
        {
            var identity = HttpContext.User.Identity as ClaimsIdentity;
            if (identity != null)
            {
                var userClaim = identity.FindFirst("Id") ?? identity.FindFirst(ClaimTypes.NameIdentifier);
                if (userClaim != null) return int.Parse(userClaim.Value);
            }
            return 0;
        }

        [HttpGet("my-cart")]
        public async Task<IActionResult> GetMyCart()
        {
            int userId = GetUserId();
            var result = await _cartService.GetUserCartItems(userId);
            return Ok(result);
        }

        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] AddToCartModel model)
        {
            int userId = GetUserId();
            await _cartService.AddToCart(userId, model.ProductId);
            return Ok(new { Message = "Item Added" });
        }

        [HttpPost("decrease-qty")]
        public async Task<IActionResult> DecreaseQty([FromBody] AddToCartModel model)
        {
            int userId = GetUserId();
            await _cartService.DecreaseQuantity(userId, model.ProductId);
            return Ok(new { Message = "Qty Updated" });
        }
    }
}