import { useState } from "react";
import mock from "../../data/mock.json";
import { Card, PageHeader, Table, Segmented, Note, Badge } from "../../components/ui";
import { HBars, StateMachine, Legend } from "../../components/charts";

export default function Policy() {
  const [p, setP] = useState(0.1);
  const miss = mock.cancelSensitivity.find((c) => c.cancelProb === p).missed;
  const A = mock.userResponseAssumptions;
  return (
    <>
      <PageHeader title="Alert policy" subtitle="Table VII · what the two-stage check-in buys, and what it costs." />
      <Card title="Policy comparison" pad={false}>
        <Table rows={mock.policies} columns={[{ key: "name", label: "Policy", render: (r) => <b>{r.name}</b> }, { key: "falseAlarm", label: "False alarms %", align: "right", render: (r) => r.falseAlarm.toFixed(1) }, { key: "missed", label: "Missed threats %", align: "right", render: (r) => r.missed.toFixed(1) }, { key: "delay", label: "Added delay", align: "right", render: (r) => `${r.delay} s` }]} />
      </Card>
      <div className="grid g2" style={{ marginTop: "1rem" }}>
        <Card title="False alarms vs missed threats"><HBars rows={mock.policies.map((x) => ({ label: x.name, value: x.falseAlarm }))} max={12} fmt={(v) => `${v.toFixed(1)}%`} labelWidth={150} color="#d97706" />
          <p className="small muted">Two-stage 15 s cuts false alarms from 9.6% to 1.4%, but misses rise from 1.4% to 11.2%.</p></Card>
        <Card title="Sensitivity: does a threatened user cancel?" action={<Segmented label="Cancel probability" value={p} onChange={setP} options={mock.cancelSensitivity.map((c) => ({ value: c.cancelProb, label: `${c.cancelProb * 100}%` }))} />}>
          <p style={{ fontSize: "2rem", margin: ".2rem 0", fontWeight: 700 }}>{miss}% <span className="muted small">threats missed</span></p>
          <HBars rows={mock.cancelSensitivity.map((c) => ({ label: `cancel ${c.cancelProb * 100}%`, value: c.missed }))} max={60} fmt={(v) => `${v}%`} labelWidth={110} color="#dc2626" highlight={(r) => r.label === `cancel ${p * 100}%`} />
          <Note tone="warn" title="Main limitation">If a person under duress taps “I’m safe”, the system stays quiet. A field study is needed to know how often that happens. Manual SOS stays available in every state.</Note>
        </Card>
        <Card title="Assumed behaviour of benign users"><Table dense rows={A.benignIgnore} columns={[{ key: "window", label: "Window", render: (r) => `${r.window} s` }, { key: "p", label: "P(user ignores a false alarm)", align: "right" }]} />
          <p className="small muted">Threatened users are assumed to cancel with p = {A.threatenedCancel}. {A.note}</p></Card>
        <Card title="State machine"><StateMachine /></Card>
      </div>
    </>
  );
}
