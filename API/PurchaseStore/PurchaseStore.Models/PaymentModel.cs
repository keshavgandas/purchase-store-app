namespace PurchaseStore.Models
{
    // Frontend se amount aayega order create karne ke liye
    public class PaymentInitiateModel
    {
        public decimal Amount { get; set; }
    }

    // Payment success hone ke baad verification data aayega
    public class PaymentVerifyModel
    {
        public string RazorpayOrderId { get; set; }
        public string RazorpayPaymentId { get; set; }
        public string RazorpaySignature { get; set; }
    }
}