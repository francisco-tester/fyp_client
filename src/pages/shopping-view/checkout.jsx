import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { formatFCFA } from "@/lib/utils";
import paypalLogo from "@/assets/paypal.png";
import mobileMoneyLogo from "@/assets/MTN_momo.png";
import orangeMoneyLogo from "@/assets/Orange_Money.png";
import api from "@/lib/api";
import { getFCFAToUSD } from "@/lib/exchangerate";

const PAYMENT_OPTIONS = [
  { key: "paypal", label: "PayPal", logo: paypalLogo },
  { key: "mobileMoney", label: "Mobile Money", logo: mobileMoneyLogo },
  { key: "orangeMoney", label: "Orange Money", logo: orangeMoneyLogo },
];

export default function ShoppingCheckout() {
  const { cartItems } = useSelector((s) => s.shopCart);
  const { user } = useSelector((s) => s.auth);
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [selected, setSelected] = useState(null);
  /* const [momoPhone, setMomoPhone] = useState(""); */
  const [isPaymentStart, setIsPaymemntStart] = useState(false);
  const { toast } = useToast();

  const totalCartAmount =
    cartItems?.items?.reduce(
      (sum, item) => sum + (item.salePrice || item.price) * item.quantity,
      0
    ) || 0;

  /* useEffect(() => {
    setMomoPhone(currentSelectedAddress?.phone?.trim() || "");
  }, [currentSelectedAddress?.phone]); */
  /* if (/^\2376[0-8]/.test(addrPhone)) ||  setSelected("mobileMoney");
      else if (/^\23769/.test(addrPhone)) setSelected("orangeMoney"); just example*/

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
    if (selected === "mobileMoney" && !PhoneToUse) {
      toast({
        title: "Enter phone number for Mobile Money",
        variant: "destructive",
      });
      return false;
    }
    return true;
  }

  /* const openNewWindow = (value) => {
    window.open(value, "_blank", "width=600,height=400,left=200,top=200");
  }; */

  const [usdAmount, setUsdAmount] = useState(null);
  const [showConversion, setShowConversion] = useState(false);

  // Listen for payment method changes and convert fcfa to usd
  useEffect(() => {
    async function fetchUsd() {
      if (selected === "paypal") {
        try {
          const rate = await getFCFAToUSD();
          const usd = Number((totalCartAmount * rate).toFixed(2));
          setUsdAmount(usd);
          setShowConversion(true);
        } catch (err) {
          setShowConversion(false);
          setUsdAmount(null);
        }
      } else {
        setShowConversion(false);
        setUsdAmount(null);
      }
    }
    fetchUsd();
  }, [selected, totalCartAmount]);

  async function handleCheckout() {
    const phoneToUse = currentSelectedAddress?.phone?.trim();
    if (!validate(phoneToUse)) return;

    let amountToSend = totalCartAmount;
    if (selected === "paypal" && usdAmount) {
      amountToSend = usdAmount;
    }

    const orderPayload = {
      userId: user?.userId, // Use _id for MongoDB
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
        /* pincode: currentSelectedAddress?.pincode, */
        phone: phoneToUse,
        notes: currentSelectedAddress?.notes,
      },
      orderStatus: "pending",
      paymentMethod: selected,
      paymentStatus: "pending",
      totalAmount: amountToSend, // <-- USD if PayPal, FCFA otherwise
      orderDate: new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    };

    setIsPaymemntStart(true);
    try {
      // Save order payload for later use (for payment-success or PayPal return page)
      localStorage.setItem("pendingOrderPayload", JSON.stringify(orderPayload));

      const response = await api.post("/shop/order/create", orderPayload);

      if (selected === "paypal") {
        window.location.href = response.data.approvalURL;
      } else {
        // Do this:
        window.location.href = response.data.link;
        /* openNewWindow(response.data.link); */
        // Optionally, navigate to payment-success page directly
        // navigate("/shop/payment-success");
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
            {/* Only show conversion if PayPal is selected */}
            {selected === "paypal" && showConversion && usdAmount && (
              <div className="text-blue-700 font-semibold">
                {`${formatFCFA(totalCartAmount)} = $${usdAmount}`}
              </div>
            )}
          </div>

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
            {/* {selected === "orangeMoney" && (
              <div className="mt-4">
                <label className="block mb-1">Phone number</label>
                <input
                  type="tel"
                  value={momoPhone}
                  onChange={(e) => setMomoPhone(e.target.value)}
                  placeholder="+2376XXXXXXXX"
                  className="w-full border rounded p-2"
                  // To show phone number you have entered in the address chosen
                />
              </div>
            )} */}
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

          {/* <Button
            onClick={handleCheckout}
            disabled={isPaymentStart || !selected}
            className="w-full py-4 text-lg">
            {isPaymentStart
              ? `Processing ${
                  selected === "paypal"
                    ? "PayPal payment"
                    : "Mobile Money payment"
                }…`
              : "Checkout"}
          </Button> */}
        </div>
      </div>
    </div>
  );
}
