// Gom danh sách ghế thành các hàng theo chữ cái đầu tên ghế (A1, A2... B1...).
// Trước đây sơ đồ ghế cố định 16 ghế/hàng, nên phòng có số ghế mỗi hàng khác 16 bị vẽ sai hàng.
const parseSeatName = (seat) => {
  const name = seat?.name || seat?.label || "";
  const match = /^([A-Za-z]+)\s*(\d+)?/.exec(name);
  return {
    row: match ? match[1].toUpperCase() : "?",
    number: match && match[2] ? parseInt(match[2], 10) : 0,
  };
};

const compareRow = (a, b) => (a.length - b.length) || a.localeCompare(b);

export default function groupSeatsByRow(seats) {
  const map = {};
  (seats || []).forEach((seat) => {
    const { row, number } = parseSeatName(seat);
    if (!map[row]) map[row] = [];
    map[row].push({ seat, number });
  });

  const rows = Object.keys(map)
    .sort(compareRow)
    .map((row) => ({
      row,
      seats: map[row].sort((a, b) => a.number - b.number).map((x) => x.seat),
    }));

  const maxPerRow = rows.reduce((max, r) => Math.max(max, r.seats.length), 0);
  return { rows, maxPerRow };
}
