import { FlatCompat } from "@eslint/eslintrc";

// Adaptador de compatibilidad para extender presets de eslint-config-next en ESLint 9
const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [
  {
    ignores: [".next/**", "out/**", "next-env.d.ts"],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
