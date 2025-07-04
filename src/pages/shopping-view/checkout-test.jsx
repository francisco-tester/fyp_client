import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createMomoRequest, createNewOrder } from "@/store/shop/order-slice";
import { useToast } from "@/components/ui/use-toast";
import { formatFCFA } from "@/lib/utils";

import paypalLogo from "@/assets/paypal.png";
import mobileMoneyLogo from "@/assets/MTN_momo.png";
import orangeMoneyLogo from "@/assets/Orange_Money.png";
import api from "@/lib/api";

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const PAYMENT_OPTIONS = [
  { key: "paypal", label: "PayPal", logo: paypalLogo },
  { key: "mobileMoney", label: "Mobile Money", logo: mobileMoneyLogo },
  { key: "orangeMoney", label: "Orange Money", logo: orangeMoneyLogo },
];

export default function ShoppingCheckout() {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((s) => s.shopCart);
  const { user } = useSelector((s) => s.auth);
  const { approvalURL } = useSelector((s) => s.shopOrder);
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [selected, setSelected] = useState(null);

  const [momoPhone, setMomoPhone] = useState(""); // phone for MoMo; initialize from saved address

  const [isPaymentStart, setIsPaymemntStart] = useState(false);
  const { toast } = useToast();

  console.log(currentSelectedAddress, "cartItems");

  const totalCartAmount =
    cartItems?.items?.reduce(
      (sum, item) => sum + (item.salePrice || item.price) * item.quantity,
      0
    ) || 0;

  useEffect(() => {
    if (approvalURL) {
      window.location.href = approvalURL;
    }
  }, [approvalURL]);

  // Whenever the user picks a saved address with a phone,
  // seed momoPhone and auto-select the right MoMo option:
  useEffect(() => {
    const addrPhone = currentSelectedAddress?.phone?.trim();
    if (addrPhone) {
      setMomoPhone(addrPhone);
      // Cameroon MTN MoMo: 2376 followed by [0–8]
      if (/^\2376[0-8]/.test(addrPhone)) {
        setSelected("mobileMoney");
      }
      // Cameroon Orange Money: 23769...
      else if (/^\23769/.test(addrPhone)) {
        setSelected("orangeMoney");
      }
    }
  }, [currentSelectedAddress]);

  function validate(PhoneToUse) {
    if (!cartItems?.items?.length) {
      toast({ title: "Cart is empty", variant: "destructive" });
      return false;
    }
    if (!currentSelectedAddress) {
      toast({ title: "Select an address", variant: "destructive" });
      return false;
    }
    if (!selected) {
      toast({ title: "Choose a payment method", variant: "destructive" });
      return false;
    }

    // require phone if using Mobile Money
    if (selected === "mobileMoney" && !PhoneToUse) {
      toast({
        title: "Enter phone number for Mobile Money",
        variant: "destructive",
      });
      return false;
    }
    return true;
  }

  const openNewWindow = (value) => {
    // Replace 'https://www.example.com' with your desired URL
    // The second argument '_blank' opens it in a new window/tab
    // The third argument (optional) allows you to specify window features like size, position, etc.
    window.open(value, "_blank", "width=600,height=400,left=200,top=200");
  };

  async function handleCheckout() {
    const phoneToUse = momoPhone.trim() || currentSelectedAddress?.phone;
    if (!validate(phoneToUse)) return;

    // determine final payment method by phone prefix
    // let finalMethod = selected;

    const orderPayload = {
      userId: user?.id,
      cartId: cartItems?._id,
      cartItems: cartItems.items.map((item) => ({
        productId: item?.productId,
        title: item?.title,
        image: item?.image,
        price: item?.salePrice > 0 ? item?.salePrice : item?.price,
        quantity: item?.quantity,
      })),
      addressInfo: {
        addressId: currentSelectedAddress?._id,
        address: currentSelectedAddress?.address,
        city: currentSelectedAddress?.city,
        pincode: currentSelectedAddress?.pincode,
        // override phone only for mobileMoney
        phone: phoneToUse,
        notes: currentSelectedAddress?.notes,
      },
      orderStatus: "pending",
      // paymentMethod: finalMethod,
      paymentStatus: "pending",
      totalAmount: totalCartAmount,
      orderDate: new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    };

    setIsPaymemntStart(true);
    try {
      // const response = await dispatch(createMomoRequest(orderPayload)).unwrap.then((response)=>{
      //   console.log(response);

      // });

      //     const createMomoRequest = createAsyncThunk(
      //       "/order/makeMomoRequest",
      //       async (orderData) => {
      //         const response = await api.post(
      //           "/shop/order/makeMomoRequest",
      //           orderData
      //         );

      //         console.log(response.data);

      //         return response.data;
      //       }
      //     );

      // console.log(createMomoRequest);

      if (selected === "paypal") {
        try {
          const response = await dispatch(createNewOrder(orderPayload)).unwrap;
          if (response.promptPin) {
            toast({
              title: "Almost there!",
              description: "Please approve the payment on your phone.",
            });
          }
        } catch (err) {
          toast({ variant: "destructive", title: err.message });
        } finally {
          setIsPaymemntStart(false);
        }
      } else {
        const response = await api.post(
          "/shop/order/makeMomoRequest",
          orderPayload
        );

        openNewWindow(response.data.link);
      }
    } catch (err) {
      toast({ variant: "destructive", title: err.message });
    } finally {
      setIsPaymemntStart(false);
    }
  }

  return (
    <div className="flex flex-col">
      <div className="relative h-[300px] w-full overflow-hidden">
        <img
          src={img}
          alt="Checkout Hero"
          className="h-full w-full object-cover object-center"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5 p-5">
        <Address
          selectedId={currentSelectedAddress}
          setCurrentSelectedAddress={setCurrentSelectedAddress}
        />
        <div className="flex flex-col gap-4">
          {cartItems?.items?.map((item) => (
            <UserCartItemsContent key={item.productId} cartItem={item} />
          ))}

          <div className="mt-8 space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold">{formatFCFA(totalCartAmount)}</span>
            </div>
          </div>

          {/* Payment Options */}
          <div className="mt-4 w-full flex flex-col gap-4">
            {PAYMENT_OPTIONS.map(({ key, logo, label }) => (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`w-full border rounded-lg overflow-hidden
                  ${
                    selected === key
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-400"
                  }`}>
                <img
                  src={logo}
                  alt={label}
                  className="w-full h-auto max-h-12 object-contain"
                />
              </button>
            ))}
          </div>

          <Button
            onClick={handleCheckout}
            disabled={isPaymentStart || !selected}
            className="w-full py-4 text-lg">
            {isPaymentStart
              ? `Processing ${
                  selected === "paypal"
                    ? "PayPal payment"
                    : selected === "mobileMoney"
                    ? "Mobile Money payment"
                    : "Orange Money payment"
                }…`
              : "Checkout"}
          </Button>
        </div>
      </div>
    </div>
  );
}
