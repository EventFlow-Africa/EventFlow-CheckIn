import { motion } from "framer-motion";
import { authItem } from "./AuthShell";

export function AuthDivider({ children = "or continue with email" }: { children?: string }) {
  return (
    <motion.div variants={authItem} className="my-5 flex items-center gap-3 text-[11px] text-muted">
      <span className="h-px flex-1 bg-line" />
      {children}
      <span className="h-px flex-1 bg-line" />
    </motion.div>
  );
}
