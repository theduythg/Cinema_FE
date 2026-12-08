import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory, useParams } from "react-router-dom";
import { Button, FormControlLabel, Radio, RadioGroup, TextField } from "@material-ui/core";
import Swal from "sweetalert2";
import bookingApi from "../../../api/bookingApi";
import { SET_STEP } from "../../../reducers/constants/BookTicket";
import useStyles from "./style";

export default function PayMent({ compact = false }) {
  const { activeStep, amount, listSeat, listSeatSelected } = useSelector((state) => state.bookTicketReducer);
  const dispatch = useDispatch();
  const history = useHistory();
  const { maLichChieu, maRap, maPhim, ngayChieu, maPhong, gioChieu } = useParams();
  const [method, setMethod] = useState("cash");
  const [customer, setCustomer] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const cashAttempt = useRef(null);
  const classes = useStyles();

  const scheduleId = Number(maLichChieu);
  const seats = (listSeat || []).filter((seat) => seat.selected).map((seat) => seat.id);
  const total = Math.round(Number(amount) || 0);
  const canContinue = seats.length > 0 && total > 0 && !busy;

  const showError = (error) => {
    Swal.fire("Không thể tiếp tục", error.response?.data?.message || error.message || "Vui lòng thử lại.", "error");
  };

  const continueToPayment = async () => {
    if (!canContinue) return;
    setBusy(true);
    try {
      await bookingApi.holdSeats({ scheduleId, seatIds: seats });
      dispatch({ type: SET_STEP, payload: { activeStep: 1 } });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const backToSeats = () => {
    dispatch({ type: SET_STEP, payload: { activeStep: 0 } });
  };

  const finish = async () => {
    if (!canContinue || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      const confirmed = await Swal.fire({
        title: method === "cash" ? "Xác nhận đã thu tiền mặt" : "Mở ZaloPay Sandbox?",
        text: "Tổng số tiền: " + total.toLocaleString("vi-VN") + " đ",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: method === "cash" ? "Đã thu tiền, xuất vé" : "Mở ZaloPay",
        cancelButtonText: "Quay lại",
      });
      if (!confirmed.isConfirmed) return;
      if (method === "cash") {
        const customerUsername = customer.trim();
        const key = JSON.stringify([scheduleId, seats, customerUsername, total]);
        if (cashAttempt.current?.key !== key) {
          cashAttempt.current = { key, id: window.crypto.randomUUID() };
        }
        const { data } = await bookingApi.sellCounterCash({
          scheduleId,
          listSeatIds: seats,
          customerUsername,
          expectedAmount: total,
          requestId: cashAttempt.current.id,
        });
        const billId = data?.id;
        if (!billId) throw new Error("Chưa nhận được mã hóa đơn. Hãy thử lại cùng đơn này.");
        history.replace("/datvechitiet/" + [maLichChieu, maRap, maPhim, ngayChieu, maPhong, gioChieu].join("/")
          + "?" + new URLSearchParams({ step: "confirm", billId }).toString());
        return;
      }
      const { data } = await bookingApi.startCheckout({ scheduleId, listSeatIds: seats });
      if (!data?.url) throw new Error("Chưa nhận được liên kết ZaloPay.");
      window.location.assign(data.url);
    } catch (error) {
      showError(error);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <aside className={compact ? undefined : classes.payMent} style={{ padding: 20 }}>
      <div>
        <p className={classes.amount} aria-live="polite">{total.toLocaleString("vi-VN")} đ</p>
        <p>Ghế: {listSeatSelected?.join(", ") || "Chưa chọn"}</p>
        {activeStep === 0 ? (
          <Button variant="contained" color="primary" disabled={!canContinue} onClick={continueToPayment}>
            Tiếp tục thanh toán
          </Button>
        ) : (
          <>
            <RadioGroup aria-label="Phương thức thanh toán" value={method} onChange={(event) => setMethod(event.target.value)}>
              <FormControlLabel value="cash" control={<Radio />} label="Tiền mặt tại quầy" />
              <FormControlLabel value="zalopay" control={<Radio />} label="ZaloPay Sandbox" />
            </RadioGroup>
            {method === "cash" && (
              <TextField
                id="counter-customer-username"
                fullWidth
                margin="normal"
                label="Tên tài khoản khách hàng"
                helperText="Để trống khi bán cho khách vãng lai."
                value={customer}
                inputProps={{ maxLength: 15 }}
                onChange={(event) => setCustomer(event.target.value)}
              />
            )}
            <Button disabled={busy} onClick={backToSeats}>Quay lại</Button>
            <Button variant="contained" color="primary" disabled={!canContinue} onClick={finish}>
              {method === "cash" ? "Xác nhận thu tiền mặt" : "Thanh toán ZaloPay"}
            </Button>
          </>
        )}
      </div>
    </aside>
  );
}
