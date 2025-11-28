import { User } from "../domain/User.js";
import { UserPort } from "../domain/UserPort.js";

// La clase UserApplication implementa la lógica de negocio relacionada con los usuarios
export class UserApplication {
  private Port: UserPort;
  constructor(port: UserPort) {
    this.Port = port;
  }

  async createUser(user: Omit<User, "id">): Promise<number> {
    // antes de crear el usuario, validamos que no exista el email
    const existUser = await this.Port.getUserByEmail(user.email);
    if (existUser) {
      throw new Error("El email ya está registrado");
    }
    return this.Port.createUser(user);
  }
  async getUserById(id: number): Promise<User | null> {
    return await this.Port.getUserById(id);
  }
  async getUserByEmail(email: string): Promise<User | null> {
    return await this.Port.getUserByEmail(email);
  }
  async getAllUsers(): Promise<User[]> {
    return await this.Port.getAllUsers();
  }
  // en esta función actualizamos el usuario, validando que el email no esté repetido
  async updateUser(id: number, user: Partial<User>): Promise<boolean> {
    // validamos que el usuario exista
    const existingUser = await this.Port.getUserById(id);
    if (!existingUser) {
      throw new Error("Usuario no encontrado");
    }
    // si user.email está definido, validamos que no esté tomado por otro usuario
    if (user.email) {
      const emailTaken = await this.Port.getUserByEmail(user.email);
      if (emailTaken && emailTaken.id !== id) {
        throw new Error("El email ya está registrado por otro usuario");
      }
    }
    return await this.Port.updateUser(id, user);
  }
  async deleteUser(id: number): Promise<boolean> {
    return await this.Port.deleteUser(id);
  }
}
