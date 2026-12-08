import React from "react";
import BookTickets from "../Bookticket";
import Desktop from "./Desktop";
import Mobile from "./Mobile";
import Modal from "./Modal";

export default function StaffBookTickets() {
  return <BookTickets DesktopView={Desktop} MobileView={Mobile} BookingModal={Modal} />;
}
