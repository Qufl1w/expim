import Dashboard from "./dashboard";
import { database, report } from "../lib/store";
export const dynamic = "force-dynamic";
export default function Page() {
  return <Dashboard initial={report(database())} />;
}
