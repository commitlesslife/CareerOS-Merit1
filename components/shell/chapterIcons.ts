import {
  Bot,
  Compass,
  FileText,
  GitBranch,
  Map as MapIcon,
  MessagesSquare,
  ShieldCheck,
  Target,
  Tent,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

/** Icon for Base Camp and each chapter route, shared by the desktop rail and the mobile tab bar. */
export const CHAPTER_ICONS: Record<string, LucideIcon> = {
  "/base-camp": Tent,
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
