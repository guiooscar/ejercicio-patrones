import { UserApplication } from "../../application/UserApplication.js";
import { Request, Response } from "express";
import { loadUserData } from "../util/user-validation.js";

 
 export class UserController {
    private app: UserApplication;
    constructor(application: UserApplication) {
        this.app = application;
    }
    async createUser(req: Request, res: Response): Promise<void> {
        try {
            // validar los datos de entrada que nos pasan con el request
            const { name, email, password, status } = loadUserData(req.body);
        } catch (error) {
            
        }
        
    }
    }