import { useState, useCallback } from "react";
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
} from "reactflow";
import type {
  Node,
  Edge,
  Connection,
  NodeChange,
  EdgeChange,
} from "reactflow";
import "reactflow/dist/style.css";
import { createPipeline, startRun, kickRun } from "./api.ts";

const initialNodes: Node[] = [
  { id: "src1", position: { x: 50, y: 80 }, data: { label: "Dataset" }, type: "input" },
  { id: "tok", position: { x: 280, y: 80 }, data: { label: "Tokenizer" } },
  { id: "lora", position: { x: 520, y: 80 }, data: { label: "LoRA Fine-Tune" } },
];
const initialEdges: Edge[] = [{ id: "e1", source: "src1", target: "tok" }];

function App() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const addEvalNode = () => {
    const id = `eval-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      { id, position: { x: 760, y: 80 }, data: { label: "Eval" } },
    ]);
    setEdges((eds) => [...eds, { id: `e-${Date.now()}`, source: "lora", target: id }]);
  };

  const currentPipeline = () => ({
    name: "sft-qlora-llama3",
    nodes: nodes.map((n) => ({ id: n.id, type: (n.data as any)?.label || n.type, params: {} })),
    edges: edges.map((e) => [e.source, e.target]),
    resources: { gpu: "A100-40G" },
  });

  const exportPipeline = () => {
    const pipeline = currentPipeline();
    navigator.clipboard.writeText(JSON.stringify(pipeline, null, 2));
    alert("Pipeline JSON copied to clipboard.");
  };

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <div style={{ position: "absolute", zIndex: 10, padding: 8 }}>
        <button onClick={addEvalNode} style={{ marginRight: 8 }}>+ Eval Node</button>
        <button onClick={exportPipeline} style={{ marginRight: 8 }}>Copy Pipeline JSON</button>
        <button
          onClick={async () => {
            const saved = await createPipeline(currentPipeline());
            alert(`Saved pipeline: ${saved.id}`);
          }}
          style={{ marginRight: 8 }}
        >
          Save to Backend
        </button>
        <button
          onClick={async () => {
            const saved = await createPipeline(currentPipeline());
            const run = await startRun(saved.id);
            const final = await kickRun(run.id);
            alert(`Run ${final.id} status: ${final.status}\nLogs:\n${final.logs.join("\n")}`);
          }}
        >
          Save + Simulate Run
        </button>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}

export default App;
