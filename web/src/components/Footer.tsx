import "../styles/Footer.css";
import linkedInImg from "../assets/images/linkedin-icon.png";
import GithubImg from "../assets/images/github-icon.png";
// import { Component } from "@/components/ui/etheral-shadow";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <h2>Felix Yamoah Asante</h2>
          {/* TODO: add an href to each once the profile links are known */}
          <div className="site-footer-socials">
            <a>
              <img src={linkedInImg} alt="LinkedIn" />
            </a>
            <a>
              <img src={GithubImg} alt="GitHub" />
            </a>
          </div>
        </div>
        <div className="site-footer-contact">
          <h2>Contact me</h2>
          <a href="mailto:felixasante2005@gmail.com">
            felixasante2005@gmail.com
          </a>
          <a href="tel:0509923363">+233 509 923 363</a>
          <a href="https://unknownnymus.dev/" target="_blank">
            unknownnymus.dev
          </a>
        </div>
        <p className="site-footer-legal">
          © 2026 Quizicular Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
