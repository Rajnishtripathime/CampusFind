const Footer = () => {
    return (
        <footer className="footer">
            <h3>CampusFind</h3>
            <p>AI-Powered College Lost & Found Portal</p>
            <p>
                Built with MERN Stack, FastAPI and CLIP AI
            </p>
            <p>© {new Date().getFullYear()} CampusFind</p>
        </footer>
    );
};

export default Footer;