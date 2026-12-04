import { Diagram } from "@/components/diagrams";
import { figures } from "@/content/media";
import { parseNote } from "@/lib/markdown";
import { Callout } from "./callout";
import { FigureView } from "./figure-view";
import { Flow } from "./flow";

export function NoteBody({ md }: { md: string }) {
  const blocks = parseNote(md);
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "html":
            return (
              <div key={i} className="prose-notes" dangerouslySetInnerHTML={{ __html: block.html }} />
            );
          case "callout":
            return <Callout key={i} type={block.type} title={block.title} html={block.html} />;
          case "flow":
            return <Flow key={i} steps={block.steps} />;
          case "figure":
            return <FigureView key={i} figure={figures[block.id]} />;
          case "diagram":
            return <Diagram key={i} id={block.id} />;
        }
      })}
    </div>
  );
}
