import Dashboard from "@/components/virtuos/Dashboard";
import { OSProvider } from "@/components/virtuos/OSProvider";

export default function Home() {
  return (
    <OSProvider>
      <Dashboard />
    </OSProvider>
  );
}
