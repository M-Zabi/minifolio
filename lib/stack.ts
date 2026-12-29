import {
  IconBrandAndroid,
  IconBrandApple,
  IconBrandAws,
  IconBrandDocker,
  IconBrandFlutter,
  IconBrandGit,
  IconBrandGithub,
  IconBrandGithubCopilot,
  IconBrandGolang,
  IconBrandGraphql,
  IconBrandJavascript,
  IconBrandLaravel,
  IconBrandMongodb,
  IconBrandNextjs,
  IconBrandNodejs,
  IconBrandNuxt,
  IconBrandOpenai,
  IconBrandPhp,
  IconBrandPython,
  IconBrandReact,
  IconBrandReactNative,
  IconBrandRust,
  IconBrandSvelte,
  IconBrandTailwind,
  IconBrandTerraform,
  IconBrandTypescript,
  IconBrandUbuntu,
  IconBrandVite,
  IconBrandVue,
  IconDatabase,
  IconRobot,
  IconServer2,
  IconTestPipe,
  type TablerIcon,
} from "@tabler/icons-react";

export type StackItem = { id: string; label: string; Icon: TablerIcon };
export type StackGroup = { id: string; label: string; note: string; items: StackItem[] };

export const stackGroups: StackGroup[] = [
  {
    id: "languages",
    label: "Languages",
    note: "Typed by default, pragmatic everywhere else.",
    items: [
      { id: "ts", label: "TypeScript", Icon: IconBrandTypescript },
      { id: "js", label: "JavaScript", Icon: IconBrandJavascript },
      { id: "php", label: "PHP", Icon: IconBrandPhp },
      { id: "python", label: "Python", Icon: IconBrandPython },
      { id: "go", label: "Go", Icon: IconBrandGolang },
    ],
  },
  {
    id: "web-mobile",
    label: "Web & mobile",
    note: "One codebase mindset from browser to App Store.",
    items: [
      { id: "react", label: "React", Icon: IconBrandReact },
      { id: "next", label: "Next.js", Icon: IconBrandNextjs },
      { id: "react-native", label: "React Native", Icon: IconBrandReactNative },
      { id: "flutter", label: "Flutter", Icon: IconBrandFlutter },
      { id: "ios", label: "iOS", Icon: IconBrandApple },
      { id: "android", label: "Android", Icon: IconBrandAndroid },
      { id: "vue", label: "Vue", Icon: IconBrandVue },
      { id: "tailwind", label: "Tailwind CSS", Icon: IconBrandTailwind },
    ],
  },
  {
    id: "backend",
    label: "Backend & data",
    note: "APIs, CRMs, data models and the boring reliable parts.",
    items: [
      { id: "node", label: "Node.js", Icon: IconBrandNodejs },
      { id: "laravel", label: "Laravel", Icon: IconBrandLaravel },
      { id: "postgres", label: "PostgreSQL", Icon: IconDatabase },
      { id: "mongo", label: "MongoDB", Icon: IconBrandMongodb },
      { id: "graphql", label: "GraphQL", Icon: IconBrandGraphql },
    ],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    note: "Infrastructure as code, deploys on every merge.",
    items: [
      { id: "aws", label: "AWS", Icon: IconBrandAws },
      { id: "docker", label: "Docker", Icon: IconBrandDocker },
      { id: "kubernetes", label: "Kubernetes", Icon: IconServer2 },
      { id: "terraform", label: "Terraform", Icon: IconBrandTerraform },
      { id: "actions", label: "GitHub Actions", Icon: IconBrandGithub },
      { id: "linux", label: "Linux", Icon: IconBrandUbuntu },
      { id: "git", label: "Git", Icon: IconBrandGit },
    ],
  },
  {
    id: "quality-ai",
    label: "Quality & AI",
    note: "Tests that catch real bugs; models that do real work.",
    items: [
      { id: "playwright", label: "Playwright", Icon: IconTestPipe },
      { id: "vitest", label: "Vitest & Jest", Icon: IconTestPipe },
      { id: "openai", label: "LLM APIs", Icon: IconBrandOpenai },
      { id: "agents", label: "Agents", Icon: IconRobot },
      { id: "copilot", label: "AI pairing", Icon: IconBrandGithubCopilot },
    ],
  },
];

export const stackItems: StackItem[] = stackGroups.flatMap((g) => g.items);

/** What a project is built on, when that isn't in the toolbelt above. Keyed by the names in a work's `also`. */
export const foundations: Record<string, TablerIcon> = { Rust: IconBrandRust, "Svelte 5": IconBrandSvelte, Nuxt: IconBrandNuxt, Vite: IconBrandVite };

/** Splits a work's `also`: foundations lead its chips, the rest are named in a sentence. */
export function splitAlso(also: string[] = []) {
  return { base: also.filter((name) => name in foundations), others: also.filter((name) => !(name in foundations)) };
}
