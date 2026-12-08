import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";

import { BASE_URL } from "../constants/config";
import stompAuthHeaders from "./stompAuthHeaders";

export default function useSeatRealtime(scheduleId) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.authReducer.currentUser);
  const userId = useRef(null);
  userId.current = currentUser?.data?.id ?? currentUser?.id;
  const authorization = stompAuthHeaders().Authorization;

  useEffect(() => {
    if (!scheduleId) return undefined;

    let disposed = false;
    const url = new URL(BASE_URL.replace(/\/api\/?$/, "") + "/ws-cinema", window.location.origin).href;
    const client = Stomp.over(() => new SockJS(url));
    client.debug = () => {};
    client.beforeConnect = () => {
      client.connectHeaders = stompAuthHeaders();
    };
    client.onConnect = () => {
      if (disposed) return;

      client.subscribe("/topic/seats/" + scheduleId, (message) => {
        if (disposed) return;
        try {
          const event = JSON.parse(message.body);
          if (event.userId != null && Number(event.userId) === Number(userId.current)) return;

          if (Array.isArray(event.holdingSeatIds)) {
            dispatch({ type: "SYNC_HOLDING_SEATS", payload: { holdingSeatIds: event.holdingSeatIds } });
          } else if (event.seatId != null && event.isOccupied != null) {
            dispatch({ type: "UPDATE_SEAT_REALTIME", payload: { seatId: event.seatId, isOccupied: event.isOccupied } });
          }
        } catch (error) {
          console.warn("Lỗi xử lý cập nhật ghế:", error);
        }
      });

      if (client.connectHeaders.Authorization) {
        client.send("/app/seats/register", {}, JSON.stringify({ scheduleId: Number(scheduleId) }));
      }
    };

    // React StrictMode dọn lần mount thử trước khi khởi tạo kết nối thật.
    Promise.resolve().then(() => {
      if (!disposed) client.activate();
    });

    return () => {
      disposed = true;
      client.deactivate();
    };
  }, [authorization, dispatch, scheduleId]);
}
