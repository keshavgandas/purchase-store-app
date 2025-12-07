using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PurchaseStore.Core.DB_Context;
using PurchaseStore.Core.Entities;
using PurchaseStore.Models;
using Razorpay.Api;
using System.Security.Claims;

namespace PurchaseStore.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PaymentController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly PurchaseAppContext _context;

        public PaymentController(IConfiguration configuration, PurchaseAppContext context)
        {
            _configuration = configuration;
            _context = context;
        }

        private int GetUserId()
        {
            var identity = HttpContext.User.Identity as ClaimsIdentity;
            if (identity != null)
            {
                var claim = identity.FindFirst("Id") ?? identity.FindFirst(ClaimTypes.NameIdentifier);
                if (claim != null && int.TryParse(claim.Value, out int userId))
                {
                    return userId;
                }
            }
            return 0;
        }

        [HttpPost("create-order")]
        public async Task<IActionResult> CreateOrder([FromBody] PaymentInitiateModel model)
        {
            try
            {
                var key = _configuration["Razorpay:KeyId"];
                var secret = _configuration["Razorpay:KeySecret"];

                if (string.IsNullOrEmpty(key) || string.IsNullOrEmpty(secret))
                {
                    return BadRequest("Razorpay keys are missing.");
                }

                RazorpayClient client = new RazorpayClient(key, secret);

                Dictionary<string, object> options = new Dictionary<string, object>();
                options.Add("amount", model.Amount * 100);
                options.Add("receipt", "order_" + DateTime.Now.Ticks);
                options.Add("currency", "INR");
                options.Add("payment_capture", 1);

                // --- FIX: Razorpay wala Order ---
                Razorpay.Api.Order razorpayOrder = client.Order.Create(options);
                string orderId = razorpayOrder["id"].ToString();

                // --- FIX: Database wala Order ---
                var dbOrder = new PurchaseStore.Core.Entities.Order
                {
                    UserId = GetUserId(),
                    RazorpayOrderId = orderId,
                    Amount = model.Amount,
                    Status = "Pending",
                    CreatedDate = DateTime.Now
                };

                _context.Orders.Add(dbOrder);
                await _context.SaveChangesAsync();

                return Ok(new { orderId = orderId, key = key });
            }
            catch (Exception ex)
            {
                return BadRequest("Error creating order: " + ex.Message);
            }
        }

        [HttpPost("verify-payment")]
        public IActionResult VerifyPayment([FromBody] PaymentVerifyModel model)
        {
            try
            {
                var key = _configuration["Razorpay:KeyId"];
                var secret = _configuration["Razorpay:KeySecret"];

                RazorpayClient client = new RazorpayClient(key, secret);

                Dictionary<string, string> attributes = new Dictionary<string, string>();
                attributes.Add("razorpay_payment_id", model.RazorpayPaymentId);
                attributes.Add("razorpay_order_id", model.RazorpayOrderId);
                attributes.Add("razorpay_signature", model.RazorpaySignature);

                Utils.verifyPaymentSignature(attributes);

                // --- Success Logic ---
                var order = _context.Orders.FirstOrDefault(o => o.RazorpayOrderId == model.RazorpayOrderId);
                if (order != null)
                {
                    order.Status = "Success";
                    order.RazorpayPaymentId = model.RazorpayPaymentId;
                    _context.SaveChanges();
                }

                // Optional: Cart empty karne ka logic yahan daal sakte ho

                return Ok(new { status = "Success" });
            }
            catch (Exception)
            {
                return BadRequest(new { status = "Failed", message = "Payment verification failed" });
            }
        }
    }
}