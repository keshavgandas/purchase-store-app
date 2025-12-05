using PurchaseStore.Core.Entities;
using PurchaseStore.Models;
using PurchaseStore.Repository.Interface;
using PurchaseStore.Services.Interface;

namespace PurchaseStore.Services.Implementation
{
    public class CartService : ICartService
    {
        private readonly ICartRepo _cartRepo;

        public CartService(ICartRepo cartRepo)
        {
            _cartRepo = cartRepo;
        }

        // File: PurchaseStore.Services/Implementation/CartService.cs

        public async Task<IEnumerable<CartItemDetailModel>> GetUserCartItems(int userId)
        {
            var cart = await _cartRepo.GetActiveCartByUserIdAsync(userId);
            if (cart == null) return new List<CartItemDetailModel>();

            return cart.CartItems.Select(item => new CartItemDetailModel
            {
                Id = item.Id,
                ProductId = item.ProductId,

                // FIX 1: Null check lagaya (ProductName agar null ho to empty string)
                ProductName = item.Product.ProductName ?? "",

                // FIX 2: '?? 0' lagaya. Agar Price null hai to 0 maan lo.
                UnitPrice = item.Product.UnitPrice ?? 0,

                Quantity = item.Quantity,

                // FIX 3: Null check
                ImageURL = item.Product.ImageURL ?? "",

                // FIX 4: 'ImageData' Product entity me nahi hai, isliye abhi null bhejo.
                // Baad me hum ImageService se data mangwa lenge agar chahiye hoga.
                ImageData = null
            }).ToList();
        }

        public async Task AddToCart(int userId, int productId)
        {
            // 1. Get or Create Cart
            var cart = await _cartRepo.GetActiveCartByUserIdAsync(userId);
            if (cart == null)
            {
                cart = new Cart { UserId = userId, IsOrdered = false };
                cart = await _cartRepo.CreateCartAsync(cart);
            }

            // 2. Check Item
            var item = await _cartRepo.GetCartItemAsync(cart.Id, productId);
            if (item != null)
            {
                item.Quantity++;
                await _cartRepo.UpdateCartItemAsync(item);
            }
            else
            {
                item = new CartItem { CartId = cart.Id, ProductId = productId, Quantity = 1 };
                await _cartRepo.AddCartItemAsync(item);
            }
            await _cartRepo.SaveChangesAsync();
        }

        public async Task DecreaseQuantity(int userId, int productId)
        {
            var cart = await _cartRepo.GetActiveCartByUserIdAsync(userId);
            if (cart == null) return;

            var item = await _cartRepo.GetCartItemAsync(cart.Id, productId);
            if (item != null)
            {
                if (item.Quantity > 1)
                {
                    item.Quantity--;
                    await _cartRepo.UpdateCartItemAsync(item);
                }
                else
                {
                    await _cartRepo.RemoveCartItemAsync(item); // 0 hua to delete
                }
                await _cartRepo.SaveChangesAsync();
            }
        }

        // Remove full item logic (agar delete button dabaya)
        public async Task RemoveItem(int userId, int productId)
        {
            var cart = await _cartRepo.GetActiveCartByUserIdAsync(userId);
            if (cart == null) return;

            var item = await _cartRepo.GetCartItemAsync(cart.Id, productId);
            if (item != null)
            {
                await _cartRepo.RemoveCartItemAsync(item);
                await _cartRepo.SaveChangesAsync();
            }
        }
    }
}