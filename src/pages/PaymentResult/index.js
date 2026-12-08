import React, { useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import bookingApi from "../../api/bookingApi";

export default function PaymentResult() {
  const { search } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const order = params.get("order") || params.get("apptransid");
  const useLocalSession = params.get("localSession") === "ipv4" && window.location.hostname === "localhost"
    && window.location.protocol === "http:" && Boolean(window.location.port);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ loading: true });

  useEffect(() => {
    if (useLocalSession) {
      const target = new URL(window.location.href);
      target.hostname = "127.0.0.1";
      target.searchParams.delete("localSession");
      window.location.replace(target.href);
      return undefined;
    }
    if (!order) return undefined;
    let active = true;
    setResult({ loading: true });

    bookingApi.confirmCheckout(order)
      .then(async ({ data }) => {
        if (!active) return;
        if (data.status !== "PAID") {
          setResult(data);
          return;
        }

        const { data: response } = await bookingApi.getScheduleById(data.scheduleId);
        if (!active) return;

        const schedule = response.data;
        const path = [schedule.id, schedule.branch.id, schedule.movie.id,
          schedule.startDate, schedule.room.id, schedule.startTime].join("/");
        const params = new URLSearchParams({ step: "confirm", billId: data.billId });
        history.replace("/datvechitiet/" + path + "?" + params.toString());
      })
      .catch((error) => {
        if (active) {
          setResult({
            error: error.response?.status === 401
              ? "Vui lòng đăng nhập lại để kiểm tra giao dịch."
              : error.response?.data?.message || "Không kiểm tra được giao dịch. Vui lòng thử lại.",
          });
        }
      });
    return () => { active = false; };
  }, [order, attempt, history, useLocalSession]);

  const title = result.loading
    ? "Đang xác minh trên ZaloPay Sandbox…"
    : result.status === "EXPIRED"
    ? "Liên kết thanh toán đã hết hạn"
    : "ZaloPay chưa xác nhận thanh toán";

  return (
    <main style={{ maxWidth: 560, margin: "48px auto", padding: 24, textAlign: "center" }}>
      <h2>{!order ? "Thiếu mã đơn thanh toán" : result.error || title}</h2>
      {order && result.loading && <p role="status">Đang đối chiếu giao dịch với ZaloPay.</p>}
      {order && !result.loading && result.status !== "EXPIRED" && (
        <button type="button" onClick={() => setAttempt((count) => count + 1)}>Kiểm tra lại</button>
      )}
      {result.url && <p><a href={result.url}>Tiếp tục ở ZaloPay Sandbox</a></p>}
      <p><a href="/schedule">Xem lịch chiếu</a></p>
    </main>
  );
}
