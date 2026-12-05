
function Navbar() {
    return (
        <nav className="navbar">
            <h2 className="logo">🐾 PetCare</h2>

            <div className="nav-links">
                <a href="/">Dashboard</a>
                <a href="#add-pet">Add Pet</a>
                <a href="#pet-list">Pet List</a>
                <a href="#about">About</a>
            </div>
        </nav>
    );
}

export default Navbar;
