import Link from "next/link";
import type { SiteContent } from "@/lib/content";
import { ProcessImage } from "./ProcessImage";

const KAR = "/process/karambit/";
const RUGBY = "/factory-material/pu-foam-toys/product/pu-foam-rugby-ball-stress-toy/";

function StudyImage({ name, alt, caption, className = "", eager = false }: {
  name: string; alt: string; caption: string; className?: string; eager?: boolean;
}) {
  const model = name.startsWith("model");
  return (
    <ProcessImage src={`${KAR}${name}-1920.webp`} srcSet={`${KAR}${name}-960.webp 960w, ${KAR}${name}-1920.webp 1920w`} sizes="(max-width: 700px) 94vw, (max-width: 1100px) 70vw, 65vw" alt={alt} caption={caption} width={1920} height={model ? 1146 : 1080} eager={eager} className={className} />
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="process-label">{children}</p>;
}

export function ProcessShowcase({ process }: { process: SiteContent["process"] }) {
  return (
    <section className="process-showcase" id="process" aria-labelledby="process-title">
      <header className="process-page-heading">
        <Label>Avokodo / Behind the product</Label>
        <h1 id="process-title">PROCESS</h1>
        <p>From the first idea to the finer details.<br />A closer look at how a product takes shape.</p>
      </header>

      <nav className="process-index" aria-label="Process examples">
        <span className="process-label">Explore the studies</span>
        <a href="#karambit"><span>01</span> Karambit <span aria-hidden="true">↘</span></a>
        <a href="#rugby-concept"><span>02</span> Rugby ball concept <span aria-hidden="true">↘</span></a>
        <a href="#our-approach">Our approach <span aria-hidden="true">↘</span></a>
      </nav>

      <article className="process-case" id="karambit" aria-labelledby="karambit-title">
        <header className="process-case-heading">
          <Label>01 / Modeling &amp; rendering study</Label>
          <h2 id="karambit-title">KARAMBIT</h2>
          <div className="process-case-intro">
            <p>A study in curves, contrast, and character.</p>
            <p>From a digital model to a set of studio renders, this study explores how silhouette, surface, and colour work together.</p>
          </div>
        </header>

        <div className="process-editorial-grid">
          <StudyImage name="render-1-8" alt="Blue Karambit concept in a floating side view" caption="01 / The overall silhouette" className="process-lead-image" eager />
          <div className="process-detail-stack">
            <StudyImage name="render-1-7" alt="Blue and ivory Karambit concept viewed from above" caption="02 / Form from another angle" />
            <StudyImage name="render-1-9" alt="Angled blue Karambit render showing surface reflections" caption="03 / Light across the surface" />
          </div>
          <aside className="process-margin-note">
            <Label>Study notes</Label>
            <p>One continuous visual gesture.<br />A quiet base.<br />A vivid accent.</p>
            <dl><div><dt>Focus</dt><dd>Form &amp; surface</dd></div><div><dt>Medium</dt><dd>Digital model / 3D render</dd></div><div><dt>Palette</dt><dd>Ivory, cobalt, rose</dd></div></dl>
          </aside>
        </div>

        <section className="process-chapter" aria-labelledby="modeling-title">
          <div className="process-chapter-heading">
            <Label>01 / Digital development</Label>
            <h3 id="modeling-title">FORM<br />BEFORE FINISH.</h3>
            <p>The untextured model reveals the design’s underlying shape. These original modeling views show the same form before the colour and lighting studies.</p>
          </div>
          <div className="process-model-grid">
            <StudyImage name="model-1" alt="Original CATIA view of the untextured Karambit model" caption="Modeling archive / View 01" />
            <StudyImage name="model-2" alt="Second original CATIA view of the Karambit model" caption="Modeling archive / View 02" />
            <StudyImage name="model-3" alt="Third original CATIA view of the Karambit model" caption="Modeling archive / View 03" />
          </div>
        </section>

        <section className="process-chapter process-colour-chapter" aria-labelledby="colour-title">
          <div className="process-chapter-heading">
            <Label>02 / Colour &amp; surface</Label>
            <h3 id="colour-title">SAME FORM.<br />A NEW CHARACTER.</h3>
            <p>A second colour direction changes the visual tone. Reflective rose surfaces sit against the pale, textured body, with each view revealing a different play of light.</p>
          </div>
          <div className="process-colour-pair">
            <StudyImage name="render-2-10" alt="Rose-coloured Karambit concept in side view" caption="04 / Rose colour study" />
            <StudyImage name="render-2-11" alt="Rose Karambit concept shown from the opposite angle" caption="05 / Alternate composition" />
          </div>
          <div className="process-type-line" aria-hidden="true"><span>DETAILS</span><span>DEFINE<br />THE DESIGN.</span></div>
          <StudyImage name="render-2-12" alt="Overhead rose Karambit rendering showing the complete form and surface details" caption="06 / Final overhead composition — digital rendering" className="process-finale" />
          <div className="process-study-end"><Label>Karambit / Study complete</Label><p>3 modeling views. 6 renders. One visual direction explored in depth.</p><a href="#rugby-concept">Next study <span aria-hidden="true">↓</span></a></div>
        </section>
      </article>

      <article className="process-case process-rugby" id="rugby-concept" aria-labelledby="rugby-title">
        <header className="process-case-heading">
          <Label>02 / Concept to product</Label>
          <h2 id="rugby-title">A PLAYFUL<br />POINT OF VIEW.</h2>
          <div className="process-case-intro"><p>Rugby ball / PU foam toy</p><p>A familiar shape, explored through colour, texture, and touch. This example brings together concept imagery, a product rendering, and a photograph of the physical sample.</p></div>
        </header>
        <div className="process-rugby-grid">
          <ProcessImage className="process-rugby-sketch" src={`${RUGBY}sketch.webp`} alt="Rugby ball concept illustration with red and yellow panels and texture studies" width={1024} height={1536} caption="01 / Concept illustration — shape, colour, texture" />
          <div className="process-rugby-development">
            <div className="process-small-copy"><Label>Visualise it</Label><h3>From lines<br />to volume.</h3><p>Use concept views to explore the colour blocks and surface pattern, then see how they read on a complete three-dimensional form.</p></div>
            <ProcessImage src={`${RUGBY}render/01.webp`} alt="Red and yellow rugby ball product rendering" width={1254} height={1254} caption="02 / Product visualisation" />
          </div>
        </div>
        <div className="process-sample-row">
          <ProcessImage src={`${RUGBY}picture/02.webp`} alt="Hand pressing the red and yellow foam rugby ball sample" width={1800} height={1350} caption="03 / Physical sample photograph" />
          <div className="process-small-copy"><Label>Make it tangible</Label><h3>Design you<br />can feel.</h3><p>A physical sample brings scale, texture, and touch into the conversation. Here, a hand-pressed sample shows a quality that a rendering alone cannot communicate.</p><Link className="process-inline-link" href="/catalog/pu-foam-toys/pu-foam-rugby-ball-stress-toy/">Explore the product <span aria-hidden="true">↗</span></Link></div>
        </div>
      </article>

      <section className="process-approach" id="our-approach" aria-labelledby="approach-title">
        <div className="process-approach-heading"><Label>The bigger picture</Label><h2 id="approach-title">{process.title}</h2><p>{process.intro}</p></div>
        <ol>{process.steps.map(step => <li key={step.id}><Label>{step.number}</Label><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
      </section>

      <div className="process-contact"><div><Label>Your next product</Label><h2>Let’s give your<br />idea a form.</h2></div><Link className="process-contact-link" href="/contact/">Start a conversation <span aria-hidden="true">↗</span></Link></div>
    </section>
  );
}
