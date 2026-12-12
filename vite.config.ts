import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

// Prerendered pages bake DEPLOY_ENV in at build time (src/lib/site.ts publicRobots).
// Fail closed: anything but an explicit production build is a noindex preview.
// cloudflare.config.ts gives the Worker the same value.
process.env.DEPLOY_ENV = process.env.DEPLOY_ENV === "production" ? "production" : "preview";

export default defineConfig({
  plugins: [
    vinext({
      cache: { cdn: staticAssetsAdapter() },
      prerender: { routes: "*" },
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
