import bcrypt from "bcryptjs";

export const hashPassword = (password: string) => bcrypt.hash(password, 10);
export const checkPassword = (password: string, hash: string | null | undefined) => (hash ? bcrypt.compare(password, hash) : Promise.resolve(false));
