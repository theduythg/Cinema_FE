import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Alert, Box, Paper, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import moment from "moment";

import theatersApi from "../../../api/theatersApi";
import BtnGoToCheckOutPhong from "../../../components/BtnGoToCheckOutPhong";

export default function Showtime() {
  const movieList = useSelector((state) => state.movieReducer.movieList);
  const theaterList = useSelector((state) => state.theaterReducer.theaterList);
  const today = moment().format("YYYY-MM-DD");
  const [mode, setMode] = useState("branch");
  const [startDate, setStartDate] = useState(today);
  const [branchId, setBranchId] = useState("");
  const [movieId, setMovieId] = useState("");
  const [showtimes, setShowtimes] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setShowtimes(null);
    setError(false);

    theatersApi.getShowtimes({ startDate, movieId, branchId })
      .then(({ data }) => {
        if (active) setShowtimes(data.data);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => { active = false; };
  }, [startDate, branchId, movieId]);

  const groups = useMemo(() => {
    const grouped = new Map();
    for (const showtime of showtimes || []) {
      const { movie, branch } = showtime;
      const key = movie.id + ":" + branch.id;
      if (!grouped.has(key)) grouped.set(key, { key, movie, branch, showtimes: [] });
      grouped.get(key).showtimes.push(showtime);
    }
    const label = mode === "branch" ? "branch" : "movie";
    return [...grouped.values()].sort((a, b) => a[label].name.localeCompare(b[label].name, "vi"));
  }, [mode, showtimes]);

  const branchFilter = (
    <TextField
      id="schedule-branch"
      select
      label="Rạp chiếu"
      value={branchId}
      onChange={(event) => setBranchId(event.target.value)}
      SelectProps={{ native: true }}
      InputLabelProps={{ shrink: true }}
    >
      <option value="">Tất cả rạp</option>
      {theaterList?.data?.content?.map((branch) => (
        <option key={branch.id} value={branch.id}>{branch.name}</option>
      ))}
    </TextField>
  );

  const movieFilter = (
    <TextField
      id="schedule-movie"
      select
      label="Phim"
      value={movieId}
      onChange={(event) => setMovieId(event.target.value)}
      SelectProps={{ native: true }}
      InputLabelProps={{ shrink: true }}
    >
      <option value="">Tất cả phim</option>
      {movieList?.data?.map((movie) => (
        <option key={movie.id} value={movie.id}>{movie.name}</option>
      ))}
    </TextField>
  );

  return (
    <Box id="lichchieu" sx={{ maxWidth: 1100, mx: "auto", px: 2, py: 3 }}>
      <Tabs value={mode} onChange={(_, selected) => setMode(selected)} variant="fullWidth" aria-label="Cách xem lịch chiếu">
        <Tab label="Đặt vé theo rạp" value="branch" />
        <Tab label="Đặt vé theo phim" value="movie" />
      </Tabs>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ my: 2, "& > *": { flex: 1 } }}>
        <TextField
          label="Ngày chiếu"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value || today)}
          inputProps={{ min: today }}
          InputLabelProps={{ shrink: true }}
        />
        {mode === "branch" ? branchFilter : movieFilter}
        {mode === "branch" ? movieFilter : branchFilter}
      </Stack>

      {error ? (
        <Alert severity="error">Không tải được lịch chiếu. Vui lòng thử lại.</Alert>
      ) : showtimes === null ? (
        <Typography role="status">Đang tải lịch chiếu…</Typography>
      ) : groups.length === 0 ? (
        <Typography role="status">Không có suất chiếu phù hợp.</Typography>
      ) : (
        <Stack spacing={2}>
          {groups.map(({ key, branch, movie, showtimes: items }) => (
            <Paper key={key} variant="outlined" sx={{ p: 2 }}>
              <Typography component="h2" variant="h6">{mode === "branch" ? branch.name : movie.name}</Typography>
              <Typography color="text.secondary">{mode === "branch" ? movie.name : branch.name}</Typography>
              <Typography variant="body2" color="text.secondary">{branch.address}</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                {items.map((item) => (
                  <BtnGoToCheckOutPhong
                    key={item.id}
                    lichChieuTheoPhim={item.startTime}
                    duration={movie.duration}
                    idLich={item.id}
                    maPhim={movie.id}
                    ngayChieu={item.startDate}
                    maPhong={item.room.id}
                    gioChieu={item.startTime}
                    maRap={branch.id}
                    phong={item.room.name}
                  />
                ))}
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}
