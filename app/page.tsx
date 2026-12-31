import Image from "next/image";
import { Tour } from "@/components/tour";
import { VisitForm } from "@/components/visit-form";
import { brand, homes, steps } from "@/lib/content";

const statement =
  "A floor plan tells you where the walls are. It cannot tell you how the light lands at six in the evening. So we built the walk first.";

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#tour">
          {brand.name} <span>{brand.suffix}</span>
        </a>
        <nav aria-label="Main">
          <a href="#homes">Homes</a>
          <a href="#approach">Approach</a>
          <a className="button small" href="#visit">
            Schedule a visit
          </a>
        </nav>
      </header>

      <main>
        <Tour />

        <section className="statement">
          <p>
            {statement.split(" ").map((word, i) => (
              <span key={i}>{word} </span>
            ))}
          </p>
        </section>

        <section id="homes" className="homes">
          <h2>Homes open for viewing</h2>
          <div className="home-grid">
            {homes.map((home) => (
              <article key={home.name}>
                <div className="home-photo">
                  <Image src={home.image} alt={home.alt} fill sizes="(max-width: 760px) 100vw, 55vw" />
                </div>
                <h3>{home.name}</h3>
                <p>{home.note}</p>
                <p className="facts">{home.facts}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="approach" className="approach">
          <h2>From screen to front door</h2>
          <ol>
            {steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="visit" className="visit">
          <div>
            <h2>Come and see it with the lamps on.</h2>
            <p>Tell us which home and when. We will confirm the time with you.</p>
          </div>
          <VisitForm />
        </section>
      </main>

      <footer className="site-footer">
        <p className="wordmark">
          {brand.name} <span>{brand.suffix}</span>
        </p>
        <a href={`mailto:${brand.email}`}>{brand.email}</a>
        <a href="#tour">Walk the house again</a>
      </footer>
    </>
  );
}
