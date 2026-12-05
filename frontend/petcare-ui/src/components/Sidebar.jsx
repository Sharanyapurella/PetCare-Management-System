
function Sidebar({ activePage, setActivePage }) {

    const menuItems = [
        { name: "Dashboard", icon: "🏠" },
        { name: "Pets", icon: "🐾" },
        { name: "Owners", icon: "👥" },
        { name: "Veterinarians", icon: "🩺" },
        { name: "Appointments", icon: "📅" },
        { name: "Medical Records", icon: "📋" }
    ];

    return (
        <aside className="sidebar">

            <h2 className="sidebar-logo">🐾 PetCare</h2>

            <p className="menu-heading">MAIN MENU</p>

            <nav className="sidebar-menu">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        className={
                            activePage === item.name
                                ? "sidebar-link active"
                                : "sidebar-link"
                        }
                        onClick={() => setActivePage(item.name)}
                    >
                        <span>{item.icon}</span>
                        {item.name}
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                Pet Care Management System
            </div>

        </aside>
    );
}

export default Sidebar;
