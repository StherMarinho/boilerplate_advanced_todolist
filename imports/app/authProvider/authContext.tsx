import React, { createContext } from 'react';
import { IUserProfile } from '/imports/modules/userprofile/api/userProfileSch';
import { IMeteorError } from '/imports/typings/IMeteorError';

interface IAuthContext {/*propriedades */
    isLoggedIn: boolean; //se ta logado
    user?: IUserProfile; //o usuario
    userLoading: boolean; //se ele ta carregando
    logout: (callback: () => void) => void;
    signIn: (email: string, password: string, callback: (err?: IMeteorError) => void) => void;
}

const AuthContext = createContext<IAuthContext>({} as IAuthContext);

export default AuthContext;
export type { IAuthContext };