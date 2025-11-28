import { User } from "./User.js";
// aca declaramos los metodos que va a usar el repositorio para manejar los usuarios
export interface UserPort {
    createUser(user: Omit<User, 'id'>): Promise<number>;
    updateUser(id: number, user: Partial<User>): Promise<boolean>;
    deleteUser(id: number): Promise<boolean>;
    getUserById(id: number): Promise<User | null>;
    getUserByEmail(email: string): Promise<User | null>;
    getAllUsers(): Promise<User[]>;
}