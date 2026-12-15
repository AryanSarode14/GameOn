import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { UserProvider } from "./context/UserContext.jsx";
import Layout from "./components/Layout.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import Home from "./components/Home.jsx";
import LoginPage from "./components/LoginPage.jsx";
import GameBoard from "./components/GameBoard.jsx";
import GameForm from "./components/GameForm.jsx";
import GameInsights from "./components/GameInsights.jsx";
import PlayerLog from "./components/PlayerLog.jsx";
import LogForm from "./components/LogForm.jsx";
import PlayerStats from "./components/PlayerStats.jsx";
import NotFound from "./components/NotFound.jsx";

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/games" element={<GameBoard />} />
            <Route
              path="/games/new"
              element={
                <RequireLogin>
                  <GameForm />
                </RequireLogin>
              }
            />
            <Route
              path="/games/:id/edit"
              element={
                <RequireLogin>
                  <GameForm />
                </RequireLogin>
              }
            />
            <Route path="/games/insights" element={<GameInsights />} />
            <Route
              path="/log"
              element={
                <RequireLogin>
                  <PlayerLog />
                </RequireLogin>
              }
            />
            <Route
              path="/log/new"
              element={
                <RequireLogin>
                  <LogForm />
                </RequireLogin>
              }
            />
            <Route
              path="/log/:id/edit"
              element={
                <RequireLogin>
                  <LogForm />
                </RequireLogin>
              }
            />
            <Route
              path="/log/stats"
              element={
                <RequireLogin>
                  <PlayerStats />
                </RequireLogin>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </UserProvider>
  );
}

App.propTypes = {};

export default App;
