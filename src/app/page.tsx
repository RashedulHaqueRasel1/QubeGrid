import Dashboard from "@/components/editor/Dashboard";
import { EditorNavProvider } from "@/context/EditorNav";
import { ThemeProvider } from "@/context/ThemeContext";

export default function Home() {
  return (
    <ThemeProvider>
      <EditorNavProvider>
        <Dashboard />
      </EditorNavProvider>
    </ThemeProvider>
  );
}
