using Microsoft.EntityFrameworkCore;
using PurchaseStore.Core.DB_Context;
using PurchaseStore.Core.Entities;
using PurchaseStore.Repository.Interface;

namespace PurchaseStore.Repository.Implementation
{
    public class CartRepo : ICartRepo
    {
        private readonly PurchaseAppContext _context;

        public CartRepo(PurchaseAppContext context)
        {
            _context = context;
        }

        public async Task<Cart> GetActiveCartByUserIdAsync(int userId)
        {
            // Active cart wo hai jo abhi order nahi hua (IsOrdered = false)
            return await _context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product) // Product data bhi saath layein
                .FirstOrDefaultAsync(c => c.UserId == userId && !c.IsOrdered);
        }

        public async Task<Cart> CreateCartAsync(Cart cart)
        {
            await _context.Carts.AddAsync(cart);
            await _context.SaveChangesAsync();
            return cart;
        }

        public async Task<CartItem> GetCartItemAsync(int cartId, int productId)
        {
            return await _context.CartItems
                .FirstOrDefaultAsync(ci => ci.CartId == cartId && ci.ProductId == productId);
        }

        public async Task AddCartItemAsync(CartItem item)
        {
            // Fix: 'AddAsync' use karo taaki method sach me async ho
            await _context.CartItems.AddAsync(item);
        }

        public async Task UpdateCartItemAsync(CartItem item)
        {
            // Update async nahi hota EF Core me, to hum bas Task return kar denge
            _context.CartItems.Update(item);
            await Task.CompletedTask;
        }

        public async Task RemoveCartItemAsync(CartItem item)
        {
            _context.CartItems.Remove(item);
            await Task.CompletedTask;
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}