import { AppProviders } from "@/components/providers/app-providers";
import { ScreenerShell } from "@/components/screener/screener-shell";

export default function Home() {
  return (
    <AppProviders>
      <ScreenerShell />
    </AppProviders>
  );
}
