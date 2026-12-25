import { LightThemeEditor } from "@/components/admin/light-theme-editor";
import { getSiteThemeRepository } from "@/lib/db/repositories";

import { saveLightTheme } from "./actions";

export default async function ThemeAdminPage() {
  const colors = await getSiteThemeRepository().getLightTheme();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">Theme</h1>
        <p className="text-sm text-muted-foreground">
          Colours for light mode across the whole site. Dark mode is unchanged. Visitors see light
          mode when they pick it with the sun/moon toggle or their device is set to light.
        </p>
      </div>
      <LightThemeEditor initialColors={colors} action={saveLightTheme} />
    </div>
  );
}
