import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Items from "./pages/Items";
import ReportItem from "./pages/ReportItem";
import ItemDetails from "./pages/ItemDetails";
import Matches from "./pages/Matches";
import Claims from "./pages/Claims";
import Profile from "./pages/Profile";

const App = () => {
    return (
        <>
            <Navbar />

            <main>
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route
                        path="/lost"
                        element={<Items type="lost" />}
                    />

                    <Route
                        path="/found"
                        element={<Items type="found" />}
                    />

                    <Route
                        path="/items/:id"
                        element={<ItemDetails />}
                    />

                    <Route
                        path="/report"
                        element={
                            <ProtectedRoute>
                                <ReportItem />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/matches/:id"
                        element={
                            <ProtectedRoute>
                                <Matches />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/claims/:id"
                        element={
                            <ProtectedRoute>
                                <Claims />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<h1>404 - Page Not Found</h1>}
                    />
                </Routes>
            </main>

            <Footer />
        </>
    );
};

export default App;