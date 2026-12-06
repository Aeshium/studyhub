import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/lib/assignment-questions.ts",
        "src/lib/auth.ts",
        "src/lib/lesson-content.ts",
        "src/lib/password-policy.ts",
        "src/lib/queries.ts",
        "src/lib/role-access.ts",
        "src/app/api/admin/users/route.ts",
        "src/app/api/auth/firebase/route.ts",
      ],
      reporter: ["text"],
      reportsDirectory: "coverage",
    },
  },
});
