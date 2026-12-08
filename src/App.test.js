import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { MemoryRouter, Route, Switch } from "react-router-dom";
import { TicketDeskRedirect } from "./App";
import rootReducer from "./reducers";

test("khách chưa đăng nhập được dẫn đến trang đăng nhập nhân viên khi mở trang soát vé", () => {
  const store = createStore(rootReducer, applyMiddleware(thunk));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/check-ticket"]}>
        <Switch>
          <Route path="/check-ticket" component={TicketDeskRedirect} />
          <Route path="/staff"><button type="button">Đăng nhập</button></Route>
        </Switch>
      </MemoryRouter>
    </Provider>
  );

  expect(screen.getByRole("button", { name: "Đăng nhập" })).toBeInTheDocument();
  expect(screen.queryByRole("textbox", { name: /nhập mã đặt vé/i })).not.toBeInTheDocument();
});
