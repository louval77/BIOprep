import type { TopicId, TopicNotes } from "../types";
import chemistry from "./chemistry";
import proteins from "./proteins";
import nucleic from "./nucleic";
import cell from "./cell";
import energy from "./energy";
import photosynthesis from "./photosynthesis";
import proteinSynthesis from "./protein-synthesis";
import cellDivision from "./cell-division";
import reproduction from "./reproduction";
import genetics from "./genetics";
import variation from "./variation";
import biotech from "./biotech";
import nervous from "./nervous";
import circulation from "./circulation";
import homeostasis from "./homeostasis";
import plants from "./plants";
import evolution from "./evolution";
import ecology from "./ecology";
import conservation from "./conservation";

/** Конспекты по темам. Порядок разделов задаётся порядком подтем в topics.ts. */
export const notesByTopic: Record<TopicId, TopicNotes> = {
  chemistry,
  proteins,
  nucleic,
  cell,
  energy,
  photosynthesis,
  "protein-synthesis": proteinSynthesis,
  "cell-division": cellDivision,
  reproduction,
  genetics,
  variation,
  biotech,
  nervous,
  circulation,
  homeostasis,
  plants,
  evolution,
  ecology,
  conservation,
};
