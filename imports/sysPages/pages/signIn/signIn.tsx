import React, { useContext, useEffect } from 'react';
import SignInStyles from './signInStyles';
import { useNavigate, Link } from 'react-router-dom';
import SysTextField from '../../../ui/components/sysFormFields/sysTextField/sysTextField';
import SysForm from '../../../ui/components/sysForm/sysForm';
import SysFormButton from '../../../ui/components/sysFormFields/sysFormButton/sysFormButton';
import { signInSchema } from './signinsch';
import { Box, Typography } from '@mui/material';
import SysIcon from '../../../ui/components/sysIcon/sysIcon';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';
import AppLayoutContext from '/imports/app/appLayoutProvider/appLayoutContext';

const SignInPage: React.FC = () => {
	const { showNotification } = useContext(AppLayoutContext);
	const { user, signIn } = useContext<IAuthContext>(AuthContext);
	const navigate = useNavigate();
	const { Container, Content, FormContainer, FormWrapper } = SignInStyles;

	const handleSubmit = ({ email, password }: { email: string; password: string }) => {
		//console.log({ email, password })
		signIn(email, password, (err) => {
			if (!err) {
				navigate('/');
				return;
			}

			showNotification({
				type: 'error',
				title: 'Erro ao tentar logar',
				message: 'Email ou senha inválidos'
			});
		});
	};

	const handleForgotPassword = () => navigate('/password-recovery');

	useEffect(() => {
		if (user) navigate('/');
	}, [user]);

	return (
		<Container>
			<Content>
				<Typography variant="h1" display={'inline-flex'} gap={1}>
					<Typography variant="inherit" color={(theme) => theme.palette.sysText?.tertiary}>
						{'{'}
					</Typography>
					To Do List
					<Typography variant="inherit" color="sysText.tertiary">
						{'}'}
					</Typography>
				</Typography>

				<FormContainer>
					<Typography variant="h5">Acesse o sistema</Typography>
					<SysForm schema={signInSchema} onSubmit={handleSubmit} debugAlerts={false}>
						<FormWrapper>
							<SysTextField name="email" label="Email" fullWidth placeholder="Digite seu email" />
							<SysTextField label="Senha" fullWidth name="password" placeholder="Digite sua senha" type="password" />
							{/*<Button variant="text" sx={{ alignSelf: 'flex-end' }} onClick={handleForgotPassword}>
								<Typography variant="link">Esqueci minha senha</Typography>
							</Button>*/}
							<Box />
							<SysFormButton variant="contained" color="primary" endIcon={<SysIcon name={'arrowForward'} />}>
								Entrar
							</SysFormButton>
							<Typography variant="body2" align='center'>
								Não possui uma conta? {' '}
								<Link to="/signup" style={{ color: 'inherit', fontWeight: 600 }}>
									Cadastre-se
								</Link>
							</Typography>
							<Typography variant="body2" align="center">
								<Link to="/password-recovery" style={{ color: 'inherit', fontWeight: 600 }} onClick={handleForgotPassword}>
									Esqueci minha senha
								</Link>
							</Typography>
						</FormWrapper>
					</SysForm>
				</FormContainer>

				<Box component="img" src="/images/wireframe/synergia-logo.svg" sx={{ width: '100%', maxWidth: '400px' }} />
			</Content>
		</Container>
	);
};

export default SignInPage;
