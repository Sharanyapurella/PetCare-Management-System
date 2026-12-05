
import { useState } from "react";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import PetList from "./pages/PetList";
import AddPet from "./pages/AddPet";
import OwnerList from "./pages/OwnerList";
import VeterinarianList from "./pages/VeterinarianList";
import AppointmentList from "./pages/AppointmentList";
import MedicalRecords from "./pages/MedicalRecords";

import "./App.css";

function App() {
    const [activePage, setActivePage] = useState("Dashboard");

    const renderPage = () => {
        switch (activePage) {
            case "Dashboard":
                return <Dashboard onNavigate={setActivePage} />;

            case "Pets":
                return (
                    <>
                        <AddPet />
                        <PetList />
                    </>
                );

            case "Owners":
                return <OwnerList />;

            case "Veterinarians":
                return <VeterinarianList />;

            case "Appointments":
                return <AppointmentList />;

            case "Medical Records":
                return <MedicalRecords />;

            default:
                return <Dashboard onNavigate={setActivePage} />;
        }
    };

    return (
        <div className="app-layout">

            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            <main className="main-content">

                <header className="top-header">

                    <div className="header-page-title">
                        <h2>{activePage}</h2>
                        <p>PetCare Administration</p>
                    </div>

                    <div className="header-user">
                        <div className="header-user-avatar">
                            A
                        </div>

                        <div>
                            <strong>Administrator</strong>
                            <span>Clinic Management</span>
                        </div>
                    </div>

                </header>

                <div className="page-content">
                    {renderPage()}
                </div>

            </main>
        </div>
    );
}

export default App;
