type Nav = (path: string) => void;
let fn: Nav | null = null;
export const setNavigator = (f: Nav) => { fn = f; };
export const go = (path: string) => fn?.(path);
