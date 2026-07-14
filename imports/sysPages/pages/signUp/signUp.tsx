import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SignInStyles from '../../pages/signIn/signInStyles';
import SysTextField from '../../../ui/components/sysFormFields/sysTextField/sysTextField';
import SysForm from '../../../ui/components/sysForm/sysForm';
import SysFormButton from '../../../ui/components/sysFormFields/sysFormButton/sysFormButton';
import { Box, Typography } from '@mui/material';
import SysIcon from '../../../ui/components/sysIcon/sysIcon';
import { userprofileApi } from '../../../modules/userprofile/api/userProfileApi';
import AppLayoutContext from '/imports/app/appLayoutProvider/appLayoutContext';
import { signUpSchema } from './signUpSch';

const SignUpPage: React.FC = () => {
	const { showNotification } = useContext(AppLayoutContext);
	const navigate = useNavigate();
	const { Container, Content, FormContainer, FormWrapper } = SignInStyles;

	const handleSubmit = ({ username, email, password, confirmPassword }: { username: string; email: string; password: string; confirmPassword: string; }) => {
        //console.log({ email, password })

        if(password !== confirmPassword){
            showNotification({
                type: 'error',
                title: 'Senhas não coincidem',
                message: 'A senha e a confirmação precisam ser iguais.'
            })
        }

		userprofileApi.insertNewUser({ email, username, password }, (err, any) => {
			if (err) {
				showNotification({
					type: 'error',
					title: 'Erro ao tentar cadastrar',
					message: err.reason ?? 'Não foi possível criar o usuário.'
				});
				return;
			}
			showNotification({
				type: 'success',
				message: 'Cadastro realizado com sucesso! Faça login para continuar.'
			});
			navigate('/signin');
		});
	};

	return (
		<Container>
			<Content>
				<Typography variant="h1" display="inline-flex" gap={1}>
                    <Typography variant="inherit" color={(theme) => theme.palette.sysText?.tertiary}>
                        {'{'}
                    </Typography>
                    To Do List
                    <Typography variant="inherit" color="sysText.tertiary">
                        {'}'}
                    </Typography>
                </Typography>

				<FormContainer>
                    <Typography variant="h5">Crie sua conta</Typography>
                    <SysForm schema={signUpSchema} onSubmit={handleSubmit} debugAlerts={false}>
                        <SysTextField
                                name="username"
                                label="Nome"
                                fullWidth
                                placeholder="Como quer ser chamado?"
                            />
                        <FormWrapper>
                            <SysTextField
                                name="email"
                                label="Email"
                                fullWidth
                                placeholder="Digite seu email"
                                type="email"
                            />
                            <SysTextField
                                name="password"
                                label="Senha"
                                fullWidth
                                placeholder="Crie uma senha"
                                type="password"
                            />
							<SysTextField
                                name="confirmPassword"
                                label="Confirmar Senha"
                                fullWidth
                                placeholder="Confirme sua senha"
                                type="password"
                            />
                            <Box />
                            <SysFormButton
                                variant="contained"
                                color="primary"
                                endIcon={<SysIcon name="arrowForward" />}
                            >
                                Cadastrar
                            </SysFormButton>

                            {/* Link para login */}
                            <Typography variant="body2" align="center">
                                Já tem conta?{' '}
                                <Link to="/signin" style={{ color: 'inherit', fontWeight: 600 }}>
                                    Faça login
                                </Link>
                            </Typography>
                        </FormWrapper>
                    </SysForm>
                </FormContainer>

                <Box
                    component="img"
                    src="/images/wireframe/synergia-logo.svg"
                    sx={{ width: '100%', maxWidth: '400px' }}
                />
            </Content>
        </Container>
    );
};

export default SignUpPage;