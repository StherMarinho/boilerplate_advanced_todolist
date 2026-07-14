import { validarEmail } from '../../../libs/validaEmail';
import { IDoc } from '../../../typings/IDoc';
import { ISchema } from '../../../typings/ISchema';

export const signUpSchema: ISchema<ISignUp> = {
    username: {
        type: 'String',
        label: 'Nome',
        optional: false,
        defaultValue: '',
        validationFunction: (value: string) => {
            if(!value || value.trim().length < 2){
                return 'Apelido deve ter ao menos 2 caracteres';
            }
            return undefined;
        }
    },
    email: {
        type: 'String',
        label: 'Email',
        optional: false,
        defaultValue: '',
    },
    password: {
        type: 'String',
        label: 'Senha',
        optional: false,
        defaultValue: '',
    },
    confirmPassword: {
        type: 'String',
        label: 'Confirmar Senha',
        optional: false,
        defaultValue: '',
    },
};

export interface ISignUp extends IDoc {
    email: string;
    password: string;
    confirmPassword: string;
}