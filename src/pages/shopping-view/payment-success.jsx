/* import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

function PaymentSuccessPage() {
  const navigate = useNavigate();

  return (
    <Card className="p-10">
      <CardHeader className="p-0">
        <CardTitle className="text-4xl">Payment is successfull!</CardTitle>
      </CardHeader>
      <Button className="mt-5" onClick={() => navigate("/shop/account")}>
        View Orders
      </Button>
    </Card>
  );
}

export default PaymentSuccessPage; */

/* import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/lib/api";

function PaymentSuccessPage() {
  const navigate = useNavigate();
  const [orderSaved, setOrderSaved] = useState(false);

  useEffect(() => {
    // Retrieve order details from localStorage (set before redirect)
    const orderPayload = JSON.parse(
      localStorage.getItem("pendingOrderPayload")
    );
    if (!orderPayload) return;

    // Mark as paid/confirmed for mobile money
    orderPayload.paymentStatus = "paid";
    orderPayload.orderStatus = "confirmed";

    // Call backend to save the order
    api
      .post("/shop/order/capture", orderPayload)
      .then(() => {
        setOrderSaved(true);
        localStorage.removeItem("pendingOrderPayload");
      })
      .catch(() => {
        setOrderSaved(false);
      });
  }, []);

  return (
    <Card className="p-10">
      <CardHeader className="p-0">
        <CardTitle className="text-4xl">Payment is successful!</CardTitle>
      </CardHeader>
      {orderSaved ? (
        <Button className="mt-5" onClick={() => navigate("/shop/account")}>
          View Orders
        </Button>
      ) : (
        <div className="mt-5 text-red-500">Saving your order...</div>
      )}
    </Card>
  );
}

export default PaymentSuccessPage; */

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/lib/api";

function PaymentSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const orderId = params.get("orderId");

    if (!orderId) {
      setError("No order ID found in the URL.");
      return;
    }

    api
      .get(`/shop/order/details/${orderId}`)
      .then((res) => {
        setOrder(res.data.data);
      })
      .catch(() => {
        setError("Could not fetch order details.");
      });
  }, [location]);

  return (
    <Card className="p-10 max-w-2xl mx-auto">
      <CardHeader className="p-0">
        <CardTitle className="text-4xl mb-4">
          {error
            ? "Payment Error"
            : order
            ? "Payment is successful!"
            : "Loading order details..."}
        </CardTitle>
      </CardHeader>
      {order ? (
        <>
          <div className="mb-6">
            <div>
              <b>Order ID:</b> {order.orderId}
            </div>
            <div>
              <b>Status:</b> {order.orderStatus}
            </div>
            <div>
              <b>Payment:</b> {order.paymentStatus}
            </div>
            <div>
              <b>Total:</b> {order.totalAmount} FCFA
            </div>
            <div>
              <b>Shipping Address:</b> {order.addressInfo?.address},{" "}
              {order.addressInfo?.city}
            </div>
          </div>
          <div>
            <b>Items:</b>
            <div className="grid grid-cols-1 gap-4 mt-2">
              {order.cartItems?.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-4 border rounded-lg p-2">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div>
                    <div className="font-semibold">{item.title}</div>
                    <div>Qty: {item.quantity}</div>
                    <div>Price: {item.price} FCFA</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Button className="mt-8" onClick={() => navigate("/shop/account")}>
            View All Orders
          </Button>
        </>
      ) : error ? (
        <div className="mt-5 text-red-500">{error}</div>
      ) : (
        <div className="mt-5">Please wait...</div>
      )}
    </Card>
  );
}

export default PaymentSuccessPage;
