import { toolingProcess } from "@/content/capabilities";
import { SectionHeading } from "./editorial";

export function ToolingProcess() {
  return (
    <section className="site-section site-blueprint" aria-labelledby="tooling-process-title">
      <div className="shell">
        <SectionHeading id="tooling-process-title" label="General project workflow">From requirement to handover.</SectionHeading>
        <p className="site-section-lead">The steps and inspection scope depend on the tool and the agreed project requirements.</p>
        <ol className="site-process">
          {toolingProcess.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
