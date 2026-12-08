import React from "react";
import { useSelector } from "react-redux";
import { useHistory, useLocation } from "react-router-dom";
import useStyles from "./style";
import ListSeat from "../ListSeat";
import PayMent from "../PayMent";

export default function Mobile() {
  const activeStep = useSelector((state) => state.bookTicketReducer.activeStep);
  const history = useHistory();
  const { pathname } = useLocation();
  const classes = useStyles({ isDisableBtnRight: false });

  return (
    <div>
      <section className={classes.top}>
        <button type="button" onClick={() => history.push(pathname.startsWith("/admin/") ? "/admin/showtimes" : "/staff/book")}>
          Quay lại
        </button>
        <p className={classes.stepName}>{activeStep === 0 ? "CHỌN GHẾ" : "THANH TOÁN TẠI QUẦY"}</p>
      </section>
      <div className={classes.empty} />
      <main>
        {activeStep === 0 && <ListSeat />}
        <PayMent compact />
      </main>
    </div>
  );
}
