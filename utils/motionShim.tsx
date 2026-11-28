import React from 'react';

export const AnimatePresence: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

const createMotionComponent = (Tag: string) => {
  return React.forwardRef(({ initial, animate, exit, transition, whileHover, whileTap, variants, custom, ...props }: any, ref: any) => {
    return React.createElement(Tag, { ref, ...props });
  });
};

export const motion = new Proxy({}, {
  get(_, prop: string) {
    return createMotionComponent(prop);
  }
});

export const useAnimation = () => ({
  start: () => Promise.resolve(),
  stop: () => {},
  set: () => {}
});

export const useMotionValue = (initial: any) => ({
  get: () => initial,
  set: () => {},
  onChange: () => () => {}
});

export const useTransform = () => ({
  get: () => 0
});
