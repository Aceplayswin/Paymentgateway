import { useEffect, useState } from "react";

// Same speed as the sidebar slide (--sidebar-speed in sidebar.css).
const PANEL_TRANSITION_MS = 400;

export function useFilterPanelAnimation(open) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      // Two frames: the first draws the panel closed (width 0), the second opens it,
      // so the browser has a start point and the width slides instead of jumping.
      let frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(frame);
    }

    setVisible(false);
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!visible && mounted) {
      const timer = window.setTimeout(() => setMounted(false), PANEL_TRANSITION_MS + 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [visible, mounted]);

  const handleTransitionEnd = (event, propertyName = "width") => {
    if (event.propertyName !== propertyName || visible) {
      return;
    }
    setMounted(false);
  };

  return {
    mounted,
    visible,
    handleTransitionEnd,
  };
}
