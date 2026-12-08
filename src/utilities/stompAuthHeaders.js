// Header gửi kèm frame STOMP CONNECT để backend biết ai đang giữ/nhả ghế qua WebSocket.
// (Trình duyệt không gửi được header Authorization khi mở SockJS, nên token đi trong frame CONNECT.)
export default function stompAuthHeaders() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.accessToken ? { Authorization: `Bearer ${user.accessToken}` } : {};
  } catch (e) {
    return {};
  }
}
