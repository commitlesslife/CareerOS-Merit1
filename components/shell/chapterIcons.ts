import {
  Bot,
  Compass,
  FileText,
  GitBranch,
  Map as MapIcon,
  MessagesSquare,
  ShieldCheck,
  Target,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

/** Icon for each chapter route, shared by the desktop rail and the mobile tab bar. */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  "/onboard": UserCheck,
  "/test-drive": Compass,
  "/futures": GitBranch,
  "/roadmap": MapIcon,
  "/proof": ShieldCheck,
  "/gap": Target,
  "/resume": FileText,
  "/interview": MessagesSquare,
  "/agent": Bot,
};
