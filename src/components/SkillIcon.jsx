import {
  AppWindow,
  ArrowLeftRight,
  Binary,
  Boxes,
  BrainCircuit,
  ChartScatter,
  CircuitBoard,
  CodeXml,
  Cpu,
  Database,
  HardDrive,
  Hourglass,
  ListTree,
  MonitorSmartphone,
  MousePointerClick,
  Network,
  Server,
  Table2,
} from 'lucide-react';
import { brandIcons } from '../data/brandIcons.js';
import BrandIcon from './BrandIcon.jsx';

/** Subjects without a logo. Every skill gets an icon of the same size in the same cell. */
const drawn = {
  binary: Binary,
  boxes: Boxes,
  brain: BrainCircuit,
  circuit: CircuitBoard,
  cpu: Cpu,
  database: Database,
  devices: MonitorSmartphone,
  drive: HardDrive,
  exchange: ArrowLeftRight,
  hourglass: Hourglass,
  network: Network,
  pointer: MousePointerClick,
  scatter: ChartScatter,
  server: Server,
  table: Table2,
  tree: ListTree,
  vscode: CodeXml,
  window: AppWindow,
};

export const hasIcon = (name) => name in drawn || name in brandIcons;

export default function SkillIcon({ name }) {
  const Drawn = drawn[name];
  return Drawn ? <Drawn aria-hidden="true" focusable="false" /> : <BrandIcon name={name} />;
}
