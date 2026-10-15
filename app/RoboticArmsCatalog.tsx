import Link from "next/link";
import { ROBOT_PROJECTS, type RobotProject } from "@/lib/robotic-arms";

const COLLECTION_PATH = "/catalog/robotic-arms/";

function projectPath(project: RobotProject) {
  return `${COLLECTION_PATH}${project.slug}/`;
}

function ProjectImage({ src, alt, eager = false }: {
  src: string; alt: string; eager?: boolean;
}) {
  // Keep the entire assembly visible, with the original render proportions.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

function RobotBreadcrumb({ project }: { project?: RobotProject }) {
  return (
    <nav className="catalog-breadcrumb robot-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><Link href="/">Home</Link></li>
        <li><Link href="/catalog/">Catalog</Link></li>
        <li>{project ? <Link href={COLLECTION_PATH}>Robotic Arms</Link> :
          <span aria-current="page">Robotic Arms</span>}</li>
        {project ? <li><span aria-current="page">{project.title}</span></li> : null}
      </ol>
    </nav>
  );
}

function ContactPanel() {
  return (
    <footer className="robot-contact">
      <div>
        <p className="robot-label">A mechanism for your application</p>
        <h2>Let’s design<br />your next move.</h2>
      </div>
      <div className="robot-contact-copy">
        <p>Custom robot-arm and gripper design, CAD development and manufacturing support. Tell us about your task, workspace and integration requirements.</p>
        <Link className="robot-button" href="/contact/">Discuss a custom project<span aria-hidden="true">↗</span></Link>
        <p className="robot-small-note">Physical manufacturing and delivery are quoted separately.</p>
      </div>
    </footer>
  );
}

export function RoboticArmsCollection() {
  const featured = ROBOT_PROJECTS.find((project) => project.slug === "dual-arm-robot-assembly") ?? ROBOT_PROJECTS[0];

  return (
    <div className="robot-catalog robot-collection">
      <RobotBreadcrumb />
      <header className="robot-collection-hero">
        <div className="robot-collection-hero-copy">
          <p className="robot-label">Avokodo / Design &amp; engineering</p>
          <h1 id="catalog-title">Robotic<br />Arms</h1>
          <p className="robot-collection-intro">Designed around<br />the work you do.</p>
          <p className="robot-body">From arm architecture to the final gripper. Explore our CAD and motion studies, then talk to us about a mechanism tailored to your application.</p>
          <a className="robot-inline-link" href="#projects">Explore the projects<span aria-hidden="true">↓</span></a>
        </div>
        <figure className="robot-featured">
          <Link href={projectPath(featured)} className="robot-featured-image" aria-label={`Explore ${featured.title}`}>
            <ProjectImage src={featured.cover} alt={featured.renders[0]?.alt ?? featured.title} eager />
          </Link>
          <figcaption><span>Featured / {featured.title}</span><span>CAD study</span></figcaption>
        </figure>
      </header>

      <section className="robot-projects" id="projects" aria-labelledby="robot-projects-title">
        <header className="robot-collection-toolbar">
          <h2 id="robot-projects-title">The collection <span>({String(ROBOT_PROJECTS.length).padStart(2, "0")})</span></h2>
          <p>Design <span aria-hidden="true">/</span> CAD <span aria-hidden="true">/</span> Motion</p>
        </header>
        <div className="robot-project-grid">
          {ROBOT_PROJECTS.map((project, index) => (
            <article className="robot-project-card" key={project.slug}>
              <div className="robot-card-meta"><span>{String(index + 1).padStart(2, "0")} / {project.kind}</span><span>{project.eyebrow}</span></div>
              <Link className="robot-card-image" href={projectPath(project)} aria-label={`View project: ${project.title}`}>
                <ProjectImage src={project.cover} alt={project.renders[0]?.alt ?? project.title} eager={index < 2} />
                <span className="robot-image-arrow" aria-hidden="true">↗</span>
              </Link>
              <h3><Link href={projectPath(project)}>{project.title}</Link></h3>
              <p className="robot-body">{project.summary}</p>
              <Link className="robot-inline-link" href={projectPath(project)} aria-label={`Explore project: ${project.title}`}>Explore project<span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      </section>
      <ContactPanel />
    </div>
  );
}

function RenderFigure({ render, index, eager = false, className = "" }: {
  render: RobotProject["renders"][number]; index: number; eager?: boolean; className?: string;
}) {
  return (
    <figure className={`robot-render-figure ${className}`}>
      <a className="robot-render-image" href={render.src} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${render.alt} (new tab)`}>
        <ProjectImage src={render.src} alt={render.alt} eager={eager} />
        <span className="robot-image-arrow" aria-hidden="true">↗</span>
      </a>
      <figcaption><span>{String(index + 1).padStart(2, "0")} / {render.caption}</span><span>Studio render</span></figcaption>
    </figure>
  );
}

export function RoboticArmProjectView({ project }: { project: RobotProject }) {
  const hero = project.renders[0];
  const otherRenders = project.renders.slice(1);
  const projectIndex = ROBOT_PROJECTS.findIndex((item) => item.slug === project.slug);
  const nextProject = ROBOT_PROJECTS[(projectIndex + 1) % ROBOT_PROJECTS.length];

  return (
    <article className="robot-catalog robot-project-detail">
      <RobotBreadcrumb project={project} />
      <header className="robot-detail-heading">
        <p className="robot-label">{project.eyebrow} / Design study</p>
        <h1 id="catalog-title">{project.title}</h1>
        <div className="robot-detail-intro">
          <p className="robot-body">{project.description}</p>
          <Link className="robot-button" href="/contact/">Discuss this design<span aria-hidden="true">↗</span></Link>
        </div>
        <dl className="robot-detail-facts">
          <div><dt>Project type</dt><dd>{project.kind}</dd></div>
          <div><dt>Development</dt><dd>CAD &amp; motion visualisation</dd></div>
          <div><dt>Explore</dt><dd>{project.renders.length} renders / {project.videos.length} {project.videos.length === 1 ? "animation" : "animations"}</dd></div>
        </dl>
      </header>

      {hero ? <RenderFigure render={hero} index={0} eager className="robot-detail-hero" /> : null}

      <nav className="robot-section-nav" aria-label="Project sections">
        <a href="#overview"><span>01</span>Overview</a>
        <a href="#renders"><span>02</span>Render studies</a>
        {project.videos.length ? <a href="#motion"><span>03</span>In motion</a> : null}
        <a href="#customisation"><span>{project.videos.length ? "04" : "03"}</span>Customisation</a>
      </nav>

      <section className="robot-overview robot-detail-section" id="overview" aria-labelledby="robot-overview-title">
        <div className="robot-section-heading">
          <p className="robot-label">01 / Overview</p>
          <h2 id="robot-overview-title">A closer look<br />at the mechanism.</h2>
        </div>
        <div className="robot-overview-copy">
          {project.overview.map((paragraph) => <p className="robot-body" key={paragraph}>{paragraph}</p>)}
          <h3>Design focus</h3>
          <ul className="robot-detail-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </div>
      </section>

      <section className="robot-detail-section" id="renders" aria-labelledby="robot-renders-title">
        <header className="robot-section-heading robot-section-heading--row">
          <div><p className="robot-label">02 / Render studies</p><h2 id="robot-renders-title">Form. Finish. Detail.</h2></div>
          <p className="robot-body">Different viewpoints reveal the assembly, interfaces and surface finishes. Open any image for the full-size render.</p>
        </header>
        <div className="robot-render-grid">
          {otherRenders.map((render, index) => <RenderFigure key={render.src} render={render} index={index + 1} className={otherRenders.length > 2 && otherRenders.length % 2 === 1 && index === 0 ? "robot-render-figure--wide" : ""} />)}
        </div>
      </section>

      {project.videos.length ? (
        <section className="robot-detail-section" id="motion" aria-labelledby="robot-motion-title">
          <header className="robot-section-heading robot-section-heading--row">
            <div><p className="robot-label">03 / In motion</p><h2 id="robot-motion-title">See how it moves.</h2></div>
            <p className="robot-body">Motion studies make the relationships between components easier to understand. Select a film to explore the mechanism.</p>
          </header>
          <div className={`robot-video-grid ${project.videos.length === 1 ? "robot-video-grid--single" : ""}`}>
            {project.videos.map((video) => (
              <figure className="robot-video-figure" key={video.src}>
                {/* These mechanical visualisations are silent and contain no dialogue. */}
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video src={video.src} poster={video.poster} controls playsInline preload="none" aria-label={video.title}>
                  <a href={video.src}>Open {video.title}</a>
                </video>
                <figcaption><div><h3>{video.title}</h3><span>{video.duration}</span></div><p className="robot-body">{video.description}</p></figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="robot-customisation robot-detail-section" id="customisation" aria-labelledby="robot-custom-title">
        <div className="robot-section-heading">
          <p className="robot-label">{project.videos.length ? "04" : "03"} / Customisation</p>
          <h2 id="robot-custom-title">Built around<br />your brief.</h2>
        </div>
        <div>
          <p className="robot-body">Every application starts with different constraints. We can develop the design around your parts, workspace and manufacturing requirements.</p>
          <ul className="robot-custom-list">{project.customisation.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}</ul>
          <p className="robot-small-note">Final dimensions, materials and performance requirements are agreed during project scoping. Physical manufacturing and delivery are quoted separately.</p>
        </div>
      </section>

      <div className="robot-project-credit"><p>{project.credit}</p></div>
      <nav className="robot-project-pagination" aria-label="Browse projects">
        <Link className="robot-inline-link" href={COLLECTION_PATH}><span aria-hidden="true">←</span>All robotic arms</Link>
        {nextProject ? <Link className="robot-next-project" href={projectPath(nextProject)}><span className="robot-label">Next project</span><span>{nextProject.title}<span aria-hidden="true">↗</span></span></Link> : null}
      </nav>
      <ContactPanel />
    </article>
  );
}
