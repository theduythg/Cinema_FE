import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useHistory, useParams } from "react-router-dom";
import Swal from "sweetalert2";

import ListSeat from "../ListSeat";
import ResultBookticket from "../ResultBookticket";
import useStyles from "./style";
import bookingApi from "../../../api/bookingApi";

export default function Mobile() {
  const { activeStep, listSeat, listSeatSelected } = useSelector((state) => state.bookTicketReducer);
  const { maLichChieu } = useParams();
  const history = useHistory();
  const [starting, setStarting] = useState(false);
  const confirmed = activeStep === 3;
  const selectedIds = listSeat.filter((seat) => seat.selected).map((seat) => seat.id);
  const classes = useStyles({ isDisableBtnRight: starting || (!confirmed && selectedIds.length === 0) });

  const startCheckout = async () => {
    if (confirmed) {
      history.push("/schedule");
      return;
    }
    if (starting || selectedIds.length === 0) return;

    setStarting(true);
    try {
      const { data } = await bookingApi.startCheckout({ scheduleId: Number(maLichChieu), listSeatIds: selectedIds });
      window.location.assign(data.url);
    } catch (error) {
      setStarting(false);
      Swal.fire("Không thể mở ZaloPay", error.response?.data?.message || "Vui lòng thử lại.", "error");
    }
  };

  return (
    <div>
      <section className={classes.top}>
        <div className={classes.topLeft}>
          <img className={classes.imgCancel} src="/img/bookticket/cancel-arrow.png" alt="Quay lại lịch chiếu"
            onClick={() => history.push("/schedule")} />
        </div>
        <p className={classes.stepName}>{confirmed ? "KẾT QUẢ ĐẶT VÉ" : "CHỌN GHẾ"}</p>
      </section>
      <div className={classes.empty} />
      <main style={{ paddingBottom: 72 }}>{confirmed ? <ResultBookticket /> : <ListSeat />}</main>
      <section className={classes.bottom}>
        <button className={`${classes.btnLeft} ${classes.btnBottom}`} disabled>
          {confirmed ? "Kết quả đặt vé" : listSeatSelected?.join(", ")}
        </button>
        <button className={`${classes.btnRight} ${classes.btnBottom}`}
          disabled={starting || (!confirmed && selectedIds.length === 0)} onClick={startCheckout}>
          {confirmed ? "XEM LỊCH CHIẾU" : starting ? "ĐANG MỞ ZALOPAY…" : "THANH TOÁN ZALOPAY"}
        </button>
      </section>
    </div>
  );
}
