using PurchaseStore.Core.Entities;

namespace PurchaseStore.Repository.Interface
{
    public interface ICartRepo
    {
        Task<Cart> GetActiveCartByUserIdAsync(int userId);
        Task<Cart> CreateCartAsync(Cart cart);
        Task<CartItem> GetCartItemAsync(int cartId, int productId);
        Task AddCartItemAsync(CartItem item);
        Task UpdateCartItemAsync(CartItem item);
        Task RemoveCartItemAsync(CartItem item);
        Task SaveChangesAsync();
    }
}