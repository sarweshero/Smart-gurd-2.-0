import mock from "../../data/mock.json";
import { Card, PageHeader, Note, Badge, LevelBadge } from "../../components/ui";
import { ExplainBars, scenarioScores, ScoreChart } from "../../components/extra";
import { levelFor, scenarioById } from "../../lib/format";
import { useStore } from "../../store";

export default function Explain() {
  const { state } = useStore();
  return (
    <>
      <PageHeader title="Explanations" subtitle="Why an alert fired, shown as occlusion contributions per feature group (paper §IV)." />
      <Note tone="info" title="How to read it">Each feature group is replaced with training medians; the drop in score is its contribution. Bars need not add up to the score because features interact.</Note>
      <div className="grid g2" style={{ marginTop: "1rem" }}>
        {mock.explanations.map((e) => (
          <Card key={e.id} title={e.title} subtitle={scenarioById(e.scenarioId).name} action={<LevelBadge level={levelFor(e.score, state.config)} />}>
            <ExplainBars contributions={e.contributions} score={e.score} />
            <div style={{ height: ".8rem" }} />
            <ScoreChart points={scenarioScores(e.scenarioId)} h={200} />
          </Card>
        ))}
      </div>
      <Note tone="warn" title="Limitation">These explanations describe the model, not the person’s intent. A detour (0.29) and a night walk (0.78) can look similar on a single tick, which is why the check-in exists.</Note>
    </>
  );
}
