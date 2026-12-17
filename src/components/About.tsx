import Image from "next/image";
import Reveal from "./Reveal";
import figure from "../../public/images/about-figure.png";

export default function About() {
  return (
    <section id="about" className="sec">
      <span className="lbl">ABOUT</span>
      <Reveal className="abw">
        <div className="abt">
          <div className="abl">
            <Image
              className="fig"
              src={figure}
              alt="Inked full-body illustration of Ajith Kumar standing in a black suit with one hand in his pocket"
              unoptimized
              sizes="(max-width: 820px) 60vw, 360px"
            />
          </div>
          <div className="abr">
            <h2 className="ab-h">
              AI ENGINEER
              <br />
              &amp; PRODUCT
              <br />
              BUILDER
            </h2>
            <p className="ab-f">
              <i />
              FOCUS: AI &amp; WEB APPS
            </p>
            <p className="ab-p">
              Transforming complex ideas into smart, hands-on AI systems and full-stack web applications. From
              intelligent workflows to clean, scalable interfaces, every project is built to solve real-world problems
              and deliver measurable impact—executing seamlessly from concept to launch.
            </p>
            <div className="ab-act">
              <span className="av">
                <i />
                AVAILABLE FOR FREELANCE PROJECTS
              </span>
              <a className="btn" href="#projects">
                SEE MY PROJECTS ▶
              </a>
            </div>
          </div>
        </div>
        <p className="vt">INDEPENDENT FREELANCER • AI SYSTEMS &amp; PRODUCT ENGINEERING</p>
      </Reveal>
    </section>
  );
}
