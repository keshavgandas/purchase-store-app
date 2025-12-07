using Microsoft.EntityFrameworkCore;
using PurchaseStore.Core.DB_Context;
using PurchaseStore.Core.Entities;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Runtime.Intrinsics.X86;

namespace PurchaseStore.Core.Entities
{
    public class Order
    {
        [Key]
        public int Id { get; set; }
        public int UserId { get; set; }
        public string RazorpayOrderId { get; set; }
        public string? RazorpayPaymentId { get; set; }
        public decimal Amount { get; set; }
        public string Status { get; set; } = "Pending";
        public DateTime CreatedDate { get; set; } = DateTime.Now;
    }
}