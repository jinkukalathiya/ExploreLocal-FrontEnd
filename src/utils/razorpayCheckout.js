import { api } from '../api/axios';

export const handlePayNow = async (bookingId, user, onSuccess) => {
    try {
        // 1. Create Razorpay order on your backend
        const { data } = await api.post('/payments/create-order', { bookingId });

        // 2. Configure Razorpay Checkout modal
        const options = {
            key: data.keyId, // rzp_test_...
            amount: data.amount, // in paise
            currency: data.currency,
            name: 'ExploreLocal',
            description: 'Local Experience Booking',
            order_id: data.orderId,
            handler: async function (response) {
                // 3. Verify signature on your backend
                await api.post('/payments/verify', {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    bookingId,
                });
                alert('Booking Confirmed!');
                if (onSuccess) onSuccess();
            },
            prefill: {
                name: user?.name || '',
                email: user?.email || '',
                contact: user?.phone || '9999999999',
            },
            theme: {
                color: '#2563eb',
            },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
    } catch (error) {
        console.error('Payment failed:', error);
        alert(error.response?.data?.message || 'Could not initiate payment');
    }
};