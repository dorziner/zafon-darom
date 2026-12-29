// Stand-ins for the browser preview used in development only
export const setup = () => {}, startBackground = async () => {}, updateWidget = async () => {};
export const pick = async () => globalThis.__pic || null;
export const pickDate = (v, min, ok) => ok(new Date(Date.now() + 9 * 864e5));
