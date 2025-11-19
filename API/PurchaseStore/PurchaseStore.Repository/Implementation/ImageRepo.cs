using Microsoft.AspNetCore.Http;
using PurchaseStore.Core.DB_Context;
using PurchaseStore.Core.Entities;
using PurchaseStore.Repository.Interface;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PurchaseStore.Repository.Implementation
{
    public class ImageRepo: Repository<Product>, I_ImageRepo
    {
        PurchaseAppContext _context
        {
            get
            {
                return _dbContext as PurchaseAppContext;
            }
        }

        public ImageRepo(PurchaseAppContext _db) : base(_db)
        {
        }

        public bool SaveImage(IFormFile file, int productId)
        {
            bool result = false;
            try
            {
                var productExist = _context.Products.FirstOrDefault(x => x.Id == productId);
                if (productExist != null)
                {
                    // ✅ Fixed path (as you said)
                    var fullPath = @"U:\PerkMinds\image\products\";

                    // ✅ Ensure directory exists
                    if (!System.IO.Directory.Exists(fullPath))
                    {
                        System.IO.Directory.CreateDirectory(fullPath);
                    }

                    // ✅ File name + extension
                    var fileName = file.FileName;
                    var allowedExtensions = new string[] { ".jpg", ".jpeg", ".png" };
                    var fileExtension = Path.GetExtension(fileName).ToLower();

                    // ✅ Validate file extension
                    if (!allowedExtensions.Contains(fileExtension))
                    {
                        throw new Exception("Unsupported file type. Only .jpg, .jpeg, .png allowed.");
                    }

                    // ✅ Final image path
                    var imagePath = Path.Combine(fullPath, fileName);

                    // ✅ Delete old image if exists
                    if (System.IO.File.Exists(imagePath))
                    {
                        System.IO.File.Delete(imagePath);
                    }

                    // ✅ Save the new image
                    using (FileStream stream = new FileStream(imagePath, FileMode.Create))
                    {
                        file.CopyTo(stream);
                    }

                    // ✅ Save file path in DB
                    productExist.ImageURL = imagePath;
                    _context.SaveChanges();

                    result = true;
                }
                return result;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error while saving image: {ex.Message}");
                throw;
            }
        }

    }
}
