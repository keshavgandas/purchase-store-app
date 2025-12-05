using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PurchaseStore.Core.Entities
{
    public class Cart
    {
        [Key]
        public int Id { get; set; }
        public int UserId { get; set; } // Logged in user ka ID
        public bool IsOrdered { get; set; } = false; // Checkout hone ke baad true hoga
        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Relationship
        public virtual ICollection<CartItem> CartItems { get; set; }
    }
}