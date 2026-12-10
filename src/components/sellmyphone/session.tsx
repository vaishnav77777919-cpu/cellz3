import { createContext, useContext, useState, type ReactNode } from "react";
import type { PhoneAssessment } from "@/data/devices";
export interface Booking {
  id: string;
  device: string;
  total: number;
  name: string;
  mobile: string;
  address: string;
  pincode: string;
  date: string;
  slot: string;
  payment: string;
  assessment?: PhoneAssessment;
}
const Context = createContext<{
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
}>({ bookings: [], addBooking: () => {} });
export function SellSession({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  return (
    <Context.Provider
      value={{
        bookings,
        addBooking: (booking) => {
          setBookings((old) => [...old, booking]);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useSellSession = () => useContext(Context);
export function downloadReceipt(booking: Booking) {
  const file = new Blob(
    [
      `CellZ — PICKUP REQUEST\n\nRequest: ${booking.id}\nSeller: ${booking.name}\nDevice: ${booking.device}\nEstimated payout: ₹${booking.total}\nPreferred pickup: ${booking.date}, ${booking.slot}\nAddress: ${booking.address}, ${booking.pincode}\nPayment preference: ${booking.payment}\n\nRequest received. Your preferred time is subject to confirmation by our team. No payment has been made.\nSupport: +91 7065727170`,
    ],
    { type: "text/plain;charset=utf-8" },
  );
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${booking.id}-confirmation.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
