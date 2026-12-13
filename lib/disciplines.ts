import {
  AppWindowIcon,
  CloudIcon,
  ContainerIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  SmartphoneIcon,
  SparklesIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react";

export type Discipline = { id: string; label: string; detail: string; tools: string; Icon: LucideIcon };

/** The spectrum of work: every layer from the app store to the AWS console. */
export const disciplines: Discipline[] = [
  {
    id: "mobile",
    label: "Mobile apps",
    detail: "Native-feeling iOS and Android apps from one TypeScript codebase.",
    tools: "React Native · Flutter · Expo",
    Icon: SmartphoneIcon,
  },
  {
    id: "crm",
    label: "CRM platforms",
    detail: "Customer data, pipelines and workflows that teams actually use.",
    tools: "Laravel · Postgres · role-based access",
    Icon: UsersRoundIcon,
  },
  {
    id: "web",
    label: "Web apps",
    detail: "Fast, accessible product frontends with real design systems.",
    tools: "Next.js · React · Vue",
    Icon: AppWindowIcon,
  },
  {
    id: "apis",
    label: "APIs & data",
    detail: "Typed contracts, sound data models and the boring reliable parts.",
    tools: "Node.js · GraphQL · PostgreSQL",
    Icon: DatabaseIcon,
  },
  {
    id: "aws",
    label: "AWS",
    detail: "Production workloads on managed services, sized and secured.",
    tools: "ECS · Lambda · S3 · RDS · CloudFront",
    Icon: CloudIcon,
  },
  {
    id: "devops",
    label: "DevOps",
    detail: "Reproducible environments and deploys from every merge.",
    tools: "Docker · Terraform · Kubernetes",
    Icon: ContainerIcon,
  },
  {
    id: "ci",
    label: "CI & testing",
    detail: "Pipelines that catch real bugs before customers do.",
    tools: "GitHub Actions · Playwright · Vitest",
    Icon: FlaskConicalIcon,
  },
  {
    id: "ai",
    label: "AI engineering",
    detail: "LLM features, agents and evals, plus an AI-native way of building.",
    tools: "LLM APIs · agents · RAG · evals",
    Icon: SparklesIcon,
  },
];
