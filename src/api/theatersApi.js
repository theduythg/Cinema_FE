import axiosClient from "./axiosClient";
const theatersApi = {
  //lấy thông tin toàn bộ danh sách hệ thống rạp
  getThongTinHeThongRap: () => {
    const path = "/branches/getAll";
    return axiosClient.get(path);
  },

  getThongTinPhim: (maPhim) => {
    const path = `/movies/details/${maPhim}`;
    // console.log("vô api");
    return axiosClient.get(path);
  },

  //lấy toàn bộ thông tin lịch chiếu của tất cả hệ thống
  getThongTinLichChieuHeThongRap: () => {
    const path = "/branches/getAll?page=0&size=20";
    return axiosClient.get(path);
  },

  getThongTinLichChieuTheoNgayChieu: (startDate) => {
    const path = `/schedule/getAll?page=0&size=30000&startDate=${startDate}`;
    return axiosClient.get(path);
  },

  postThemLichChieu: (schedule) => {
    const path = "/schedule/add";
    return axiosClient.post(path, schedule);
  },

  getRoomsByBranch: (branchId) => {
    const path = `/rooms/branch?branchId=${branchId}`;
    return axiosClient.get(path);
  },

  getThongTinLichChieuLe: () => {
    const path = "/schedule/getAll?page=0&size=30000";
    return axiosClient.get(path);
  },

  // Danh sách lịch chiếu cho admin, phân trang + lọc phía server.
  getLichChieuAdminPhanTrang: ({ page = 0, size = 10, movieId, branchId, startDate, sort = [] }) => {
    const params = new URLSearchParams({ page, size });
    if (movieId) params.append("movieId", movieId);
    if (branchId) params.append("branchId", branchId);
    if (startDate) params.append("startDate", startDate);
    sort.forEach((s) => params.append("sort", s));
    return axiosClient.get(`/schedule/getAll?${params.toString()}`);
  },

  getShowtimes: ({ startDate, movieId, branchId }) => {
    return axiosClient.get("/schedule/showtimes", {
      params: { startDate, movieId: movieId || undefined, branchId: branchId || undefined },
    });
  },

  getShowtimeDates: (movieId) => {
    return axiosClient.get("/schedule/dates", { params: { movieId } });
  },

  getThongTinLichChieuCoPhim: () => {
    const path = "/schedule";
    return axiosClient.get(path);
  },


  getThongTinLichChieuHeThongRapTheoRap: (branchId) => {
    const path = `/schedule/getAll?page=0&size=30000&branchId=${branchId}`;
    return axiosClient.get(path);
  },

  getThongTinLichChieuHeThongRapTheoNgayVaRap: (branchId, startDate) => {
    const path = `/schedule/getAll?page=0&size=30000&branchId=${branchId}&startDate=${startDate}`;
    return axiosClient.get(path);
  },

  getThongTinLichChieuPhimCoRap: (maPhim, branchId) => {
    const path = `schedule/getAll?page=0&size=3000&movieId=${maPhim}&branchId=${branchId}`;
    return axiosClient.get(path);
  },

  //thông tin của 1 bộ phim, kèm theo thông tin các rạp có chiếu phim đó
  getThongTinLichChieuPhim: (maPhim, branchId) => { if(!branchId) { return axiosClient.get(`schedule/getAll?page=0&size=3000&movieId=${maPhim}`); } else { return axiosClient.get(`schedule/getAll?page=0&size=3000&movieId=${maPhim}&branchId=${branchId}`); } },
  
  

  getThongTinLichCoNgay: (maPhim, branchId, startDate) => { if(!branchId) { return axiosClient.get(`schedule/getAll?page=0&size=3000&movieId=${maPhim}&startDate=${startDate}`); } else { return axiosClient.get(`schedule/getAll?page=0&size=3000&movieId=${maPhim}&branchId=${branchId}&startDate=${startDate}`); } },

  getLichCoPhong: (maPhim, branchId, startDate, maPhong) => {
    const path = `schedule/getAll?page=0&size=3000&movieId=${maPhim}&branchId=${branchId}&startDate=${startDate}&roomId=${maPhong}`;
    return axiosClient.get(path);
},

  //lấy thông tin các cum rap của 1 hệ thống
  // getListCumRapTheoHeThong: (maHeThongRap) => {
  //   const path = `/QuanLyRap/LayThongTinCumRapTheoHeThong?maHeThongRap=${maHeThongRap}`;
  //   return axiosClient.get(path);
  // },

};

export default theatersApi;

