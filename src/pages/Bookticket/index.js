import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import useMediaQuery from "@material-ui/core/useMediaQuery";

import Desktop from "./Desktop";
import Mobile from "./Mobile";
import Modal from "./Modal";
import { DISPLAY_MOBILE_BOOKTICKET } from "../../constants/config";
import usersApi from "../../api/usersApi";
import bookingApi from "../../api/bookingApi";
import stompAuthHeaders from "../../utilities/stompAuthHeaders";
import {
  GET_LISTSEAT_SUCCESS,
  INIT_DATA,
  RESET_DATA_BOOKTICKET,
  SET_ISMOBILE,
} from "../../reducers/constants/BookTicket";

export default function BookTicketsDetail({ DesktopView = Desktop, MobileView = Mobile, BookingModal = Modal }) {
  const isLazy = useSelector((state) => state.lazyReducer.isLazy);
  const { refreshKey, timeOut, isMobile, errorGetListSeatMessage, maLichChieu } = useSelector(
    (state) => state.bookTicketReducer
  );
  const currentUser = useSelector((state) => state.authReducer.currentUser);
  const { maLichChieu: scheduleId } = useParams();
  const dispatch = useDispatch();
  const mediaQuery = useMediaQuery(DISPLAY_MOBILE_BOOKTICKET);
  const [profile, setProfile] = useState(null);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let active = true;
    usersApi.getThongTinTaiKhoan()
      .then(({ data }) => { if (active) setProfile(data?.data || data); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([bookingApi.getScheduleById(scheduleId), bookingApi.getDanhSachPhongVe(scheduleId)])
      .then(([scheduleResponse, seatResponse]) => {
        if (!active) return;
        const schedule = scheduleResponse.data?.data;
        const seats = seatResponse.data?.data;
        if (!schedule || !Array.isArray(seats)) throw new Error("Thiếu dữ liệu lịch chiếu hoặc sơ đồ ghế");
        setBooking({ scheduleId, schedule, seats });
        dispatch({ type: GET_LISTSEAT_SUCCESS, payload: { data: seats } });
      })
      .catch(() => {
        if (active) setBooking({ scheduleId, error: true });
      });

    return () => {
      active = false;
      if (stompAuthHeaders().Authorization) {
        bookingApi.releaseSeats({ scheduleId: Number(scheduleId), seatIds: [] }).catch(() => {});
      }
      dispatch({ type: RESET_DATA_BOOKTICKET });
    };
  }, [dispatch, scheduleId]);

  useEffect(() => {
    if (!booking || booking.scheduleId !== scheduleId || booking.error) return;

    const account = profile || currentUser?.data || currentUser;
    dispatch({
      type: INIT_DATA,
      payload: {
        listSeat: booking.seats.map((seat) => ({ ...seat, label: seat.name, selected: false })),
        maLichChieu: scheduleId,
        taiKhoanNguoiDung: account?.id,
        email: account?.email,
        phone: account?.phone,
        thongTinPhongVe: { data: { content: [booking.schedule] } },
      },
    });
  }, [booking, currentUser, dispatch, profile, scheduleId, timeOut]);

  useEffect(() => {
    dispatch({ type: SET_ISMOBILE, payload: { isMobile: mediaQuery } });
  }, [dispatch, mediaQuery]);

  if (booking?.scheduleId === scheduleId && booking.error) {
    return <p role="alert">Không tải được thông tin suất chiếu hoặc sơ đồ ghế. Vui lòng thử lại.</p>;
  }
  if (errorGetListSeatMessage) return <div>{errorGetListSeatMessage}</div>;
  if (isLazy || maLichChieu !== scheduleId) return <p role="status">Đang tải sơ đồ ghế…</p>;

  return (
    <div style={{ backgroundColor: "white" }}>
      {isMobile ? <MobileView key={refreshKey} /> : <DesktopView key={refreshKey + 1} />}
      <BookingModal />
    </div>
  );
}
