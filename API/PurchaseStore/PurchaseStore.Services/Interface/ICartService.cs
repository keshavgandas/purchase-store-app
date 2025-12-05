using PurchaseStore.Models;

namespace PurchaseStore.Services.Interface
{
    public interface ICartService
    {
        Task<IEnumerable<CartItemDetailModel>> GetUserCartItems(int userId);
        Task AddToCart(int userId, int productId);
        Task DecreaseQuantity(int userId, int productId);
        Task RemoveItem(int userId, int productId);
    }
}