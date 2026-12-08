import React from "react";
import ListSeat from "../../Bookticket/ListSeat";
import useStyles from "./style";

export default function StaffListSeat() {
  return <ListSeat useSeatStyles={useStyles} showPriceDetails={false} />;
}
