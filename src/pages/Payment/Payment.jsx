import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../contextApi/AuthContext";
import toast from "react-hot-toast";
import { offers } from "../../data/dummyData";
import axios from "axios";

const API_LOYALTY = "http://localhost:9001/app4/api/v1";
const API_BASE = "http://localhost:9001/app2/api/v1";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");

  const { hotelId, roomId, checkIn, checkOut, roomPrice, hotelName } =
    location.state;

  const [loyalty, setLoyalty] = useState(0);
  const [redeemAmt, setRedeemAmt] = useState("");
  const [loyaltyDiscount, setLoyaltyDiscount] = useState(0);
  const [offerDiscount, setOfferDiscount] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [processing, setProcessing] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    async function fetchLoyalty() {
      try {
        const res = await axios.get(`${API_LOYALTY}/loyalty/${user.id}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Ensure token is passed correctly
          },
        });

        setLoyalty(res.data.pointsBalance);
      } catch (err) {
        console.error("Failed to fetch loyalty data:", err);
        toast.error("Could not load loyalty information.");
      }
    }

    if (user?.id && token) {
      fetchLoyalty();
    }
  }, []);

  const calculateTotalDays = () => {
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const diffTime = Math.abs(outDate - inDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const totalDays = calculateTotalDays();
  const totalAmount = roomPrice * totalDays;
  const finalAmount = Math.max(
    totalAmount - loyaltyDiscount - offerDiscount,
    0
  );

  const handleRedeem = async () => {
    const points = parseInt(redeemAmt, 10);
    if (
      !loyalty ||
      Number.isNaN(points) ||
      points <= 0 ||
      points > loyalty.pointsbalance
    ) {
      toast.error("Please enter a valid amount of points to redeem.");
      return;
    }

    try {
      const newBalance = loyalty - points;

      setLoyalty(newBalance);
      setLoyaltyDiscount(points);
      setRedeemAmt("");
      toast.success(`Redeemed ${points} points! ₹${points} discount applied.`);
    } catch (err) {
      console.error(err);
      toast.error("Redemption failed. Please try again.");
    }
  };

  const handleApplyOffer = (offerId) => {
    const offer = offers.find((o) => o.id === parseInt(offerId));
    if (offer && offer.description) {
      const match = offer.description.match(/\d+/);
      if (match) {
        const percent = parseInt(match[0], 10);
        const discount = (totalAmount * percent) / 100;
        setOfferDiscount(discount);
        setSelectedOffer(offer);
        toast.success(`Offer "${offer.title}" applied!`);
      } else {
        toast.error("Invalid discount percentage.");
      }
    } else {
      setOfferDiscount(0);
      setSelectedOffer(null);
    }
  };
const handlePayment = async () => {
  setProcessing(true);
  try {
    const response = await axios.post(
      `${API_BASE}/payment`,
      {
        bookingId: user.id,
        amount: finalAmount,
        status: "completed",
        paymentMethod: "CREDIT_CARD",
        cardNumber,
        expiryDate,
        cvv,
        hotelId,
        roomId,
        checkInDate: new Date(checkIn).toISOString(),
        checkOutDate: new Date(checkOut).toISOString(),
        loyaltyPoints: redeemAmt,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200 || response.status === 201) {
      toast.success("Payment and booking successful!");
      navigate("/user/bookings");
    } else {
      toast.error(`Unexpected response: ${response.status}`);
      console.error("Unexpected response:", response);
    }
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response) {
        // Server responded with a status code outside 2xx
        const { status, data } = err.response;
        console.error("Server error:", status, data);
        toast.error(`Payment failed: ${data?.message || "Server error"}`);
      } else if (err.request) {
        // Request was made but no response received
        console.error("Network error:", err.request);
        toast.error("Network error: Unable to reach payment server.");
      } else {
        // Something else happened
        console.error("Unexpected error:", err.message);
        toast.error(`Unexpected error: ${err.message}`);
      }
    } else {
      console.error("Non-Axios error:", err);
      toast.error("An unexpected error occurred.");
    }
  } finally {
    setProcessing(false);
  }
};


  return (
    <div className="container mx-auto my-10 p-4 max-w-lg">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold text-center text-amber-700 mb-6">
          Finalize Payment
        </h2>

        <div className="bg-gray-100 p-4 rounded-lg mb-6 space-y-2">
          <h3 className="font-bold text-lg">Booking Summary</h3>
          <div className="flex justify-between">
            <span>Hotel:</span>
            <span>{hotelName}</span>
          </div>
          <div className="flex justify-between">
            <span>Room Price:</span>
            <span>₹{roomPrice}</span>
          </div>
          <div className="flex justify-between">
            <span>Days:</span>
            <span>{totalDays}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{totalAmount.toLocaleString()}</span>
          </div>
          {loyaltyDiscount > 0 && (
            <div className="flex justify-between text-green-700 font-semibold">
              <span>Loyalty Discount:</span>
              <span>- ₹{loyaltyDiscount.toLocaleString()}</span>
            </div>
          )}
          {offerDiscount > 0 && (
            <div className="flex justify-between text-green-700 font-semibold">
              <span>Offer Discount:</span>
              <span>
                - ₹
                {offerDiscount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          )}
          <hr className="my-2" />
          <div className="flex justify-between text-xl font-bold">
            <span>Total Payable:</span>
            <span>
              ₹
              {finalAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        <div className="mb-6 bg-gray-50 p-4 rounded-lg border">
          <h3 className="font-bold mb-2">Apply an Offer</h3>
          <select
            onChange={(e) => handleApplyOffer(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md text-sm"
            defaultValue=""
          >
            <option value="">Select an available offer</option>
            {offers.map((offer) => (
              <option key={offer.id} value={offer.id}>
                {offer.title}
              </option>
            ))}
          </select>
        </div>

        {loyalty && (
          <div className="mb-6 bg-gray-50 p-4 rounded-lg border">
            <h3 className="font-bold mb-2">Redeem Loyalty Points</h3>
            <p className="text-sm text-gray-600 mb-3">
              You have <strong>{loyalty}</strong> points available.
            </p>
            <div className="flex gap-3">
              <input
                type="number"
                placeholder="Points to redeem"
                value={redeemAmt}
                onChange={(e) => setRedeemAmt(e.target.value)}
                className="w-40 px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
              <button
                onClick={handleRedeem}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold"
              >
                Redeem
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <input
            placeholder="Card Number"
            className="w-full p-3 border rounded-lg"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
          />
          <div className="flex gap-4">
            <input
              placeholder="MM/YY"
              className="w-1/2 p-3 border rounded-lg"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
            <input
              placeholder="CVV"
              className="w-1/2 p-3 border rounded-lg"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={handlePayment}
          disabled={processing}
          className="w-full mt-6 bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition disabled:bg-gray-400"
        >
          {processing
            ? "Processing..."
            : `Pay ₹${finalAmount.toLocaleString()} Now`}
        </button>
      </div>
    </div>
  );
}
