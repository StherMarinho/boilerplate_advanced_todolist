// login page overrides the form’s submit event and call Meteor’s loginWithPassword()
// Authentication errors modify the component’s state to be displayed
import React, { useContext } from 'react';
import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import TextField from '/imports/ui/components/SimpleFormFields/TextField/TextField';
import Button from '@mui/material/Button';
import SimpleForm from '/imports/ui/components/SimpleForm/SimpleForm';

import { IDefaultContainerProps } from '/imports/typings/BoilerplateDefaultTypings';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import SignInStyles from '../signIn/signInStyles';
import { useNavigate } from 'react-router-dom';
import { sysSizing } from '/imports/ui/materialui/styles';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import AppLayoutContext from '/imports/app/appLayoutProvider/appLayoutContext';

export const PasswordRecovery = (props: IDefaultContainerProps) => {
	const [loading, setLoading] = React.useState<boolean>(false);
	const [msg, setMsg] = React.useState<boolean>(false);

	const { showNotification } = useContext(AppLayoutContext);
	const navigate = useNavigate();
  const {
    Container,
    Content,
    FormContainer,
    FormWrapper,
  } = SignInStyles;

	const handleSubmit = (doc: { email: string }) => {
		const { email } = doc;
		setLoading(true);
		Accounts.forgotPassword({ email }, (err?: Meteor.Error | Error | undefined) => {
			if (err) {
				if (err.message === 'User not found [403]') {
					showNotification &&
						showNotification({
							type: 'warning',
							title: 'Problema na recuperação da senha!',
							message: 'Este email não está cadastrado em nossa base de dados!'
						});
					setLoading(false);
				} else {
					showNotification &&
						showNotification({
							type: 'warning',
							title: 'Problema na recuperação da senha!',
							message: 'Erro ao recriar a senha, faça contato com o administrador!!'
						});
					setLoading(false);
				}
			} else {
				showNotification &&
					showNotification({
						type: 'success',
						title: 'Senha enviada!',
						message: 'Siga os passos para criar uma nova senha.'
					});
				setLoading(false);
				setMsg((prev) => !prev);
			}
		});
	};

	const schema = {
		email: {
			type: 'String',
			label: 'Email',
			optional: false
		}
	};

	return (
		<Container>
			<Content>
				<Typography variant="h1" display={'inline-flex'} gap={1}>
					<Typography
						variant="inherit"
						sx={{
							color: (theme) => theme.palette.sysText?.tertiary,
						}}
					>
						{'{'}
					</Typography>
					To Do List
					<Typography variant="inherit" color="sysText.tertiary">
						{'}'}
					</Typography>
				</Typography>

				<FormContainer>
					<Typography 
						variant="h5" 
						sx={{
							color: (theme) => theme.palette.sysText?.title,
						}}
					>
						{!msg ? 'Esqueceu sua senha?' : 'Siga os passos:'}
					</Typography>

					<Typography 
						variant="body1" 
						sx={{ 
								textAlign: 'center',
								color:(theme) => theme.palette.sysText?.body
							}}
					>
						{!msg
							? 'Confirme seu e-mail abaixo para receber um link de redefinição da sua senha'
							: null}
					</Typography>
					{!msg ? (
					
					<SimpleForm schema={schema} onSubmit={handleSubmit} styles={{ display: 'block' }}>
						<FormWrapper>
							<TextField
								label="Email"
								fullWidth={true}
								name="email"
								type="email"
								placeholder="Digite seu email"
								disabled={loading}
							/>
							<Box />
							<Box sx={{ display: 'flex', gap: sysSizing.spacingFixedMd }}>
								<Button
									onClick={() => navigate('/')}
									variant="outlined"
									color="primary"
									disabled={loading}
									startIcon={<SysIcon name={'close'} />}>
									Cancelar
								</Button>
								<Button
									variant="contained"
									color="primary"
									id="submit"
									startIcon={<SysIcon name={'check'} />}
									sx={{ display: loading ? 'none' : 'flex' }}>
									{loading ? <CircularProgress size={24} /> : 'Confirmar'}
								</Button>
							</Box>
						</FormWrapper>
					</SimpleForm>
				) : (
					// Card explicativo após o envio
					<Box sx={{
						display: 'flex',
						flexDirection: 'column',
						gap: 2,
						width: '100%',
						p: 2,
						borderRadius: 2,
						border: '1px solid',
						borderColor: 'divider',
						bgcolor: 'background.paper'
					}}>

						{[
							{ step: '1', text: 'Acesse o SMTPBucket para visualizar o email enviado' },
							{ step: '2', text: 'Pesquise pelo seu endereço de email na caixa de busca' },
							{ step: '3', text: 'Clique no link que aparecerá na busca' },
							{ step: '4', text: 'Insira sua nova senha e a confirme para redefinir sua senha' },
						].map(({ step, text }) => (
							<Box key={step} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
								<Box sx={{
									width: 24, height: 24,
									borderRadius: '50%',
									bgcolor: 'primary.main',
									color: 'primary.contrastText',
									display: 'flex', alignItems: 'center', justifyContent: 'center',
									fontSize: 12, fontWeight: 700, flexShrink: 0
								}}>
									{step}
								</Box>
								<Typography variant="body2" sx={{ pt: 0.3 }}>{text}</Typography>
							</Box>
						))}

						<Button
							variant="contained"
							color="primary"
							href="https://smtpbucket.com"
							target="_blank"
							endIcon={<SysIcon name="openInNew" />}
							sx={{ mt: 1 }}>
							Abrir SMTPBucket
						</Button>

					</Box>
				)}

					<Button
						onClick={() => navigate('/')}
						variant="contained"
						color="primary"
						id="cancelar"
						startIcon={<SysIcon name={'arrowBack'}/>}
						sx={{ transition: 'all 0.3s ease', display: !msg ? 'none' : 'flex' }}>
						{loading ? <CircularProgress size={24} /> : 'Voltar para o Login'}
					</Button>
				</FormContainer>

				<Box component="img" src="/images/wireframe/synergia-logo.svg" sx={{ width: '100%', maxWidth: '400px' }} />
			</Content>
		</Container>
	);
};
