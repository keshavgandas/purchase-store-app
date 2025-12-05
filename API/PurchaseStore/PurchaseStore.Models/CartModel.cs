namespace PurchaseStore.Models
{
    // Add karne ke liye request model
    public class AddToCartModel
    {
        public int ProductId { get; set; }
    }

    // Frontend ko wapas bhejne ke liye response model
    public class CartItemDetailModel
    {
        public int Id { get; set; } // CartItem Id (delete krne ke liye)
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public string ImageURL { get; set; } // Agar URL base hai
        public string ImageData { get; set; } // Agar Base64 hai
    }
}