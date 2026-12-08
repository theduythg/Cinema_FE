import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getMovieList } from "../../reducers/actions/Movie";
import { getTheaters } from "../../reducers/actions/Theater";
import Showtime from "./Showtime";

export default function SchedulePage() {
  const dispatch = useDispatch();
  const hasMovies = useSelector((state) => Boolean(state.movieReducer.movieList?.data?.length));
  const hasBranches = useSelector((state) => Boolean(state.theaterReducer.theaterList?.data?.content?.length));

  useEffect(() => {
    if (!hasMovies) dispatch(getMovieList());
  }, [dispatch, hasMovies]);

  useEffect(() => {
    if (!hasBranches) dispatch(getTheaters());
  }, [dispatch, hasBranches]);

  return <Showtime />;
}
