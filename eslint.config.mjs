import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // El dominio es TypeScript puro: no puede depender del framework ni de la base de datos.
  {
    files: ["src/dominio/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["next", "next/*", "react", "react/*", "react-dom", "react-dom/*", "@prisma/*", "@/app", "@/app/*", "**/app", "**/app/**", "@/generated/*", "@/generated/**", "**/generated/**", "@/datos", "@/datos/*", "**/datos", "**/datos/**"],
              message: "src/dominio es TypeScript puro: no puede importar Next.js, React, Prisma ni la UI.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Cliente generado por Prisma.
    "src/generated/**",
  ]),
]);

export default eslintConfig;
